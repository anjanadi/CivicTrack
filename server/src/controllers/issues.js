import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { CATEGORIES, DUPLICATE_RADIUS_METERS, NEXT_STATUS, OPEN_STATUSES, STATUSES } from '../constants.js';
import { HttpError } from '../middleware/errors.js';
import { removeUpload } from '../middleware/upload.js';
import { boundingBox, distanceMeters } from '../utils/geo.js';

const PAGE_SIZE = 50;

async function findIssue(id) {
  const issue = await Issue.findById(id);
  if (!issue) throw new HttpError(404, 'Issue not found');
  return issue;
}

// Adds readable names before sending. Emails are deliberately left out.
const withNames = (issue) =>
  issue.populate([
    { path: 'reporter', select: 'name' },
    { path: 'officer', select: 'name department' },
    { path: 'history.by', select: 'name role' },
  ]);

export async function listIssues(req, res) {
  const { status, category, reporter, officer } = req.query;
  const filter = {};
  if (STATUSES.includes(status)) filter.status = status;
  if (Object.hasOwn(CATEGORIES, category ?? '')) filter.category = category;
  if (reporter) filter.reporter = String(reporter);
  if (officer) filter.officer = String(officer);

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const [issues, total] = await Promise.all([
    Issue.find(filter)
      .select('-history')
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Issue.countDocuments(filter),
  ]);
  res.json({ issues, total, page, pages: Math.ceil(total / PAGE_SIZE) });
}

// Open issues of the same category close to a point: possible duplicates.
export async function nearbyIssues(req, res) {
  const point = { lat: Number(req.query.lat), lng: Number(req.query.lng) };
  const { category } = req.query;
  if (!req.query.lat || !req.query.lng || !Number.isFinite(point.lat) || !Number.isFinite(point.lng)) {
    throw new HttpError(400, 'lat and lng are required');
  }
  if (!Object.hasOwn(CATEGORIES, category ?? '')) throw new HttpError(400, 'Unknown category');

  const candidates = await Issue.find({
    category,
    status: { $in: OPEN_STATUSES },
    ...boundingBox(point, DUPLICATE_RADIUS_METERS),
  }).select('title status lat lng supporters');

  const issues = candidates
    .map((issue) => ({ ...issue.toObject(), distance: Math.round(distanceMeters(point, issue)) }))
    .filter((issue) => issue.distance <= DUPLICATE_RADIUS_METERS)
    .sort((a, b) => a.distance - b.distance);
  res.json({ issues });
}

export async function getIssue(req, res) {
  const issue = await findIssue(req.params.id);
  res.json({ issue: await withNames(issue) });
}

export async function createIssue(req, res) {
  try {
    const { title, description, category, lat, lng, address } = req.body ?? {};
    if (!Object.hasOwn(CATEGORIES, category ?? '')) throw new HttpError(400, 'Choose a category');
    // Number('') is 0, so check for empty values before converting.
    if (!lat || !lng) throw new HttpError(400, 'Mark the location on the map');

    const issue = await Issue.create({
      title,
      description,
      category,
      lat,
      lng,
      address,
      department: CATEGORIES[category].department,
      photo: req.file && `/uploads/${req.file.filename}`,
      reporter: req.user._id,
      history: [{ status: 'reported', by: req.user._id }],
    });
    res.status(201).json({ issue });
  } catch (err) {
    removeUpload(req.file);
    throw err;
  }
}

// Adds or removes the current user's support.
export async function toggleSupport(req, res) {
  const issue = await findIssue(req.params.id);
  if (issue.reporter.equals(req.user._id)) throw new HttpError(400, 'You reported this issue');
  if (!OPEN_STATUSES.includes(issue.status)) throw new HttpError(400, 'This issue is already closed');

  const alreadySupports = issue.supporters.some((id) => id.equals(req.user._id));
  // $addToSet and $pull are atomic, so two users clicking together cannot overwrite each other.
  const updated = await Issue.findByIdAndUpdate(
    issue._id,
    { [alreadySupports ? '$pull' : '$addToSet']: { supporters: req.user._id } },
    { returnDocument: 'after' }
  );
  res.json({ supporters: updated.supporters.length, supported: !alreadySupports });
}

export async function assignIssue(req, res) {
  const issue = await findIssue(req.params.id);
  if (!OPEN_STATUSES.includes(issue.status)) throw new HttpError(400, 'This issue is already closed');

  const officerId = String(req.body?.officerId ?? '');
  const officer = await User.findOne({ _id: officerId, role: 'officer' });
  if (!officer) throw new HttpError(400, 'Choose a valid officer');
  if (officer.department !== issue.department) {
    throw new HttpError(400, `Choose an officer from the ${issue.department} department`);
  }

  issue.officer = officer._id;
  issue.status = 'assigned';
  issue.history.push({ status: 'assigned', note: `Assigned to ${officer.name}`, by: req.user._id });
  await issue.save();
  res.json({ issue: await withNames(issue) });
}

export async function updateStatus(req, res) {
  try {
    const issue = await findIssue(req.params.id);
    const { status, note } = req.body ?? {};

    if (req.user.role === 'officer' && !issue.officer?.equals(req.user._id)) {
      throw new HttpError(403, 'This issue is not assigned to you');
    }
    if (!NEXT_STATUS[issue.status].includes(status)) {
      throw new HttpError(400, `Cannot change status from ${issue.status} to ${status}`);
    }
    if (status === 'rejected') {
      if (req.user.role !== 'admin') throw new HttpError(403, 'Only an admin can reject');
      if (!note?.trim()) throw new HttpError(400, 'Give a reason for rejecting');
    }
    if (req.file && status !== 'resolved') {
      throw new HttpError(400, 'A photo can only be added when resolving');
    }

    issue.status = status;
    if (req.file) issue.afterPhoto = `/uploads/${req.file.filename}`;
    issue.history.push({ status, note, by: req.user._id });
    await issue.save();
    res.json({ issue: await withNames(issue) });
  } catch (err) {
    removeUpload(req.file);
    throw err;
  }
}
