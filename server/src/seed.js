// Creates one admin and one officer per department for local testing.
import mongoose from 'mongoose';
import { config } from './config.js';
import User from './models/User.js';
import { createUser } from './controllers/auth.js';
import { DEPARTMENTS } from './constants.js';

const password = process.env.SEED_PASSWORD || 'ChangeMe123';

const accounts = [
  { name: 'City Admin', email: 'admin@civictrack.test', role: 'admin' },
  ...DEPARTMENTS.map((department) => ({
    name: `${department} Officer`,
    email: `${department.split(' ')[0].toLowerCase()}@civictrack.test`,
    role: 'officer',
    department,
  })),
];

await mongoose.connect(config.mongoUri);
for (const { name, email, ...extra } of accounts) {
  if (await User.exists({ email })) continue;
  await createUser({ name, email, password }, extra);
  console.log(`Created ${email}`);
}
await mongoose.disconnect();
console.log('Seeding finished.');
