// End-to-end API tests. They need a running MongoDB and use a separate test database.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.JWT_SECRET = 'test-secret';
process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'civictrack-'));
const uri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/civictrack_test';

const { default: mongoose } = await import('mongoose');
const { default: request } = await import('supertest');
const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { createUser } = await import('../src/controllers/auth.js');

const api = request(app);
const password = 'Password123';
const tokens = {};
let officerId, issueId;

const auth = (who) => ({ Authorization: `Bearer ${tokens[who]}` });
const report = {
  title: 'Large pothole',
  description: 'Deep pothole near the school gate',
  category: 'road_damage',
  lat: 20.2961,
  lng: 85.8245,
};

async function login(who, email) {
  const res = await api.post('/api/auth/login').send({ email, password });
  tokens[who] = res.body.token;
}

before(async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await User.init();
  await createUser({ name: 'Admin', email: 'admin@t.test', password }, { role: 'admin' });
  const officer = await createUser(
    { name: 'Officer', email: 'road@t.test', password },
    { role: 'officer', department: 'Roads' }
  );
  officerId = String(officer._id);
  await login('admin', 'admin@t.test');
  await login('officer', 'road@t.test');
});

after(async () => {
  await mongoose.disconnect();
  fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true });
});

test('sign-up ignores a role sent by the client', async () => {
  for (const who of ['asha', 'ravi']) {
    const res = await api
      .post('/api/auth/register')
      .send({ name: who, email: `${who}@t.test`, password, role: 'admin' });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'citizen');
    tokens[who] = res.body.token;
  }
});

test('rejects duplicate email, weak password and injection in login', async () => {
  const dup = await api.post('/api/auth/register').send({ name: 'a', email: 'asha@t.test', password });
  assert.equal(dup.status, 409);
  const weak = await api.post('/api/auth/register').send({ name: 'a', email: 'b@t.test', password: '123' });
  assert.equal(weak.status, 400);
  const injected = await api.post('/api/auth/login').send({ email: { $ne: null }, password });
  assert.equal(injected.status, 400);
});

test('reporting needs login, a location and valid text', async () => {
  assert.equal((await api.post('/api/issues').send(report)).status, 401);
  const noLocation = await api.post('/api/issues').set(auth('asha')).send({ ...report, lat: '' });
  assert.equal(noLocation.status, 400);
  const short = await api.post('/api/issues').set(auth('asha')).send({ ...report, title: 'x' });
  assert.equal(short.status, 400);
});

test('creates an issue with a photo and routes it to a department', async () => {
  const req = api.post('/api/issues').set(auth('asha'));
  for (const [key, value] of Object.entries(report)) req.field(key, String(value));
  const res = await req.attach('photo', Buffer.from('fake'), { filename: 'a.png', contentType: 'image/png' });
  assert.equal(res.status, 201);
  assert.equal(res.body.issue.department, 'Roads');
  assert.match(res.body.issue.photo, /^\/uploads\/.+\.png$/);
  issueId = res.body.issue._id;
});

test('refuses a file that is not an image', async () => {
  const res = await api
    .post('/api/issues')
    .set(auth('asha'))
    .attach('photo', Buffer.from('<script>'), { filename: 'a.html', contentType: 'text/html' });
  assert.equal(res.status, 400);
});

test('finds possible duplicates only when they are close', async () => {
  const near = await api.get('/api/issues/nearby?category=road_damage&lat=20.2964&lng=85.8245');
  assert.equal(near.body.issues.length, 1);
  const far = await api.get('/api/issues/nearby?category=road_damage&lat=20.31&lng=85.8245');
  assert.equal(far.body.issues.length, 0);
});

test('another citizen can support and un-support, the reporter cannot', async () => {
  const url = `/api/issues/${issueId}/support`;
  assert.equal((await api.post(url).set(auth('asha'))).status, 400);
  assert.equal((await api.post(url).set(auth('ravi'))).body.supporters, 1);
  assert.equal((await api.post(url).set(auth('ravi'))).body.supporters, 0);
});

test('only an admin can assign, and officers cannot skip steps', async () => {
  const assign = `/api/issues/${issueId}/assign`;
  assert.equal((await api.patch(assign).set(auth('asha')).send({ officerId })).status, 403);
  assert.equal((await api.patch(assign).set(auth('admin')).send({ officerId })).status, 200);

  const status = `/api/issues/${issueId}/status`;
  const skip = await api.patch(status).set(auth('officer')).send({ status: 'resolved' });
  assert.equal(skip.status, 400);
  for (const next of ['in_progress', 'resolved']) {
    const res = await api.patch(status).set(auth('officer')).send({ status: next });
    assert.equal(res.body.issue.status, next);
  }
});

test('detail shows history without leaking emails', async () => {
  const res = await api.get(`/api/issues/${issueId}`);
  assert.equal(res.body.issue.history.length, 4);
  assert.ok(!JSON.stringify(res.body).includes('@t.test'));
});

test('admin statistics and error responses', async () => {
  const res = await api.get('/api/admin/stats').set(auth('admin'));
  assert.equal(res.body.total, 1);
  assert.equal(res.body.resolutionRate, 100);
  assert.equal((await api.get('/api/issues/not-an-id')).status, 400);
  assert.equal((await api.get('/api/issues/000000000000000000000000')).status, 404);
});
