import Listing from '../models/Listing.js';
import Report from '../models/Report.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// POST /api/listings/:id/reports
export const createReport = asyncHandler(async (req, res) => {
  const { reason, details } = req.validated.body;

  const listing = await Listing.findById(req.validated.params.id);
  if (!listing || listing.status === 'hidden') throw new ApiError(404, 'Listing not found');
  if (listing.seller.equals(req.user._id)) {
    throw new ApiError(400, 'You cannot report your own listing');
  }
  if (await Report.exists({ listing: listing._id, reporter: req.user._id })) {
    throw new ApiError(409, 'You have already reported this listing');
  }

  await Report.create({ listing: listing._id, reporter: req.user._id, reason, details });

  // Auto-hide once enough different users have reported it, pending your review.
  const updated = await Listing.findByIdAndUpdate(
    listing._id,
    { $inc: { reportCount: 1 } },
    { new: true }
  );
  if (updated.reportCount >= env.reportHideThreshold && updated.status === 'active') {
    updated.status = 'hidden';
    await updated.save();
  }

  res.status(201).json({ message: 'Report received. Thank you.' });
});
