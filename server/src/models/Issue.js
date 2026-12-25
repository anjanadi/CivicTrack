import mongoose from 'mongoose';
import { CATEGORIES, DEPARTMENTS, STATUSES } from '../constants.js';

const { ObjectId } = mongoose.Schema.Types;

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 500 },
    by: { type: ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    category: { type: String, required: true, enum: Object.keys(CATEGORIES) },
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
    address: { type: String, trim: true, maxlength: 200 },
    photo: String,
    afterPhoto: String,
    status: { type: String, enum: STATUSES, default: 'reported' },
    department: { type: String, enum: DEPARTMENTS, required: true },
    officer: { type: ObjectId, ref: 'User' },
    reporter: { type: ObjectId, ref: 'User', required: true },
    supporters: [{ type: ObjectId, ref: 'User' }],
    history: [historySchema],
  },
  { timestamps: true }
);

// Speeds up the duplicate check, which filters by category and coordinates.
issueSchema.index({ category: 1, lat: 1, lng: 1 });

export default mongoose.model('Issue', issueSchema);
