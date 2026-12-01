import Listing from '../models/Listing.js';
import Interest from '../models/Interest.js';
import Report from '../models/Report.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Fields never sent in list responses (contact details are for logged-in users only).
const LIST_HIDDEN_FIELDS = '-contactEmail -contactPhone -reportCount -__v';

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

export const createListing = asyncHandler(async (req, res) => {
  const body = req.validated.body;

  const listing = await Listing.create({
    ...body,
    seller: req.user._id,
    contactEmail: body.contactEmail ?? req.user.email,
  });

  res.status(201).json({ data: listing });
});

export const listListings = asyncHandler(async (req, res) => {
  const { category, q, minPrice, maxPrice, page, limit, sort } = req.validated.query;

  const filter = { status: 'active' };
  if (category) filter.category = category;
  if (q) filter.$text = { $search: q };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const [data, total] = await Promise.all([
    Listing.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .select(LIST_HIDDEN_FIELDS)
      .populate('seller', 'name')
      .lean(),
    Listing.countDocuments(filter),
  ]);

  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
});

export const myListings = asyncHandler(async (req, res) => {
  const data = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json({ data });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.validated.params.id).populate('seller', 'name createdAt');
  if (!listing) throw new ApiError(404, 'Listing not found');

  const viewer = req.user;
  const isOwner = viewer && String(listing.seller._id) === String(viewer._id);

  // Reported listings are hidden from everyone except their owner.
  if (listing.status === 'hidden' && !isOwner) throw new ApiError(404, 'Listing not found');

  const data = listing.toObject();
  delete data.__v;
  if (!isOwner) delete data.reportCount;
  if (!viewer) {
    delete data.contactEmail;
    delete data.contactPhone;
    data.contactLocked = true; // tells the frontend to show "Log in to see contact details"
  }

  res.json({ data });
});

async function loadOwnedListing(req) {
  const listing = await Listing.findById(req.validated.params.id);
  if (!listing) throw new ApiError(404, 'Listing not found');
  if (!listing.seller.equals(req.user._id)) {
    throw new ApiError(403, 'You can only change your own listings');
  }
  return listing;
}

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await loadOwnedListing(req);
  if (listing.status === 'hidden') {
    throw new ApiError(403, 'This listing is under review and cannot be edited');
  }

  Object.assign(listing, req.validated.body);
  await listing.save();

  res.json({ data: listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await loadOwnedListing(req);

  await Promise.all([
    Interest.deleteMany({ listing: listing._id }),
    Report.deleteMany({ listing: listing._id }),
  ]);
  await listing.deleteOne();

  res.status(204).end();
});
