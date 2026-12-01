import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Handles profile edits and the buyer/seller mode toggle (lastMode).
export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, req.validated.body, {
    new: true,
    runValidators: true,
  });
  res.json({ user });
});
