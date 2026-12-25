import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const toPublicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  department: u.department,
});

// Shared by public sign-up and by the admin when creating officers.
export async function createUser({ name, email, password }, extra = {}) {
  if (typeof name !== 'string' || !name.trim()) throw new HttpError(400, 'Name is required');
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    throw new HttpError(400, 'Enter a valid email');
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ name, email, passwordHash, ...extra });
}

export async function register(req, res) {
  // The role is never read from the request body, so nobody can sign up as admin.
  const user = await createUser(req.body ?? {});
  res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  // The type check also blocks query injection such as { "$ne": null }.
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json({ token: signToken(user), user: toPublicUser(user) });
}

export function me(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
