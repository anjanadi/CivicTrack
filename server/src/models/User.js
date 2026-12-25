import mongoose from 'mongoose';
import { DEPARTMENTS } from '../constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['citizen', 'officer', 'admin'], default: 'citizen' },
    department: { type: String, enum: DEPARTMENTS },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
