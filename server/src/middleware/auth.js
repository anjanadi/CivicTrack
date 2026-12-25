import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from '../config.js';
import { HttpError } from './errors.js';

export const signToken = (user) =>
  jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: '7d' });

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, 'Your session has expired, please log in again');
  }

  // Load the user each time so role changes take effect immediately.
  req.user = await User.findById(payload.id);
  if (!req.user) throw new HttpError(401, 'Account no longer exists');
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'You are not allowed to do this');
  next();
};
