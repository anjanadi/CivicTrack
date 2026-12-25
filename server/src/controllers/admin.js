import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { DEPARTMENTS } from '../constants.js';
import { HttpError } from '../middleware/errors.js';
import { createUser, toPublicUser } from './auth.js';

const countBy = (field) => Issue.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);

const toObject = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));

export async function stats(req, res) {
  const [status, category, department] = await Promise.all(
    ['status', 'category', 'department'].map(countBy)
  );
  const byStatus = toObject(status);
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  res.json({
    total,
    resolutionRate: total ? Math.round(((byStatus.resolved || 0) / total) * 100) : 0,
    byStatus,
    byCategory: toObject(category),
    byDepartment: toObject(department),
  });
}

export async function listOfficers(req, res) {
  const officers = await User.find({ role: 'officer' }).sort({ name: 1 });
  res.json({ officers: officers.map(toPublicUser) });
}

export async function createOfficer(req, res) {
  const { department } = req.body ?? {};
  if (!DEPARTMENTS.includes(department)) throw new HttpError(400, 'Choose a department');
  const officer = await createUser(req.body, { role: 'officer', department });
  res.status(201).json({ officer: toPublicUser(officer) });
}
