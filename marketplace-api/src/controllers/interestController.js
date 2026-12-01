import Listing from '../models/Listing.js';
import Interest from '../models/Interest.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// POST /api/listings/:id/interests
export const createInterest = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.validated.params.id);
  if (!listing || listing.status !== 'active') {
    throw new ApiError(404, 'Listing not found or no longer available');
  }
  if (listing.seller.equals(req.user._id)) {
    throw new ApiError(400, 'You cannot express interest in your own listing');
  }
  if (await Interest.exists({ listing: listing._id, buyer: req.user._id })) {
    throw new ApiError(409, 'You have already expressed interest in this listing');
  }

  const interest = await Interest.create({
    listing: listing._id,
    buyer: req.user._id,
    seller: listing.seller,
    message: req.validated.body.message,
  });

  res.status(201).json({
    data: interest,
    contact: { email: listing.contactEmail, phone: listing.contactPhone ?? null },
  });
});

// GET /api/interests/mine  (buyer mode)
export const myInterests = asyncHandler(async (req, res) => {
  const data = await Interest.find({ buyer: req.user._id })
    .sort({ createdAt: -1 })
    .populate('listing', 'title price images status category contactEmail contactPhone')
    .lean();
  res.json({ data });
});

// GET /api/interests/received  (seller mode)
// Buyers' phone numbers are not shared; sellers see name, email and the message.
export const receivedInterests = asyncHandler(async (req, res) => {
  const data = await Interest.find({ seller: req.user._id })
    .sort({ createdAt: -1 })
    .populate('listing', 'title price status')
    .populate('buyer', 'name email')
    .lean();
  res.json({ data });
});

// DELETE /api/interests/:id
export const withdrawInterest = asyncHandler(async (req, res) => {
  const deleted = await Interest.findOneAndDelete({
    _id: req.validated.params.id,
    buyer: req.user._id,
  });
  if (!deleted) throw new ApiError(404, 'Interest not found');
  res.status(204).end();
});
