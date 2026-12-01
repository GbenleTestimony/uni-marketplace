import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function userFromRequest(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return null; // bad or expired token
  }
  return User.findById(payload.sub);
}

export const requireAuth = asyncHandler(async (req, res, next) => {
  const user = await userFromRequest(req);
  if (!user) throw new ApiError(401, 'Authentication required');
  req.user = user;
  next();
});

// Attaches req.user when a valid token is sent, but lets anonymous requests through.
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const user = await userFromRequest(req);
  if (user) req.user = user;
  next();
});
