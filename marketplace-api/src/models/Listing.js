import mongoose from 'mongoose';
import { CATEGORIES, CONDITIONS, LISTING_STATUSES } from '../constants.js';

const listingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    price: { type: Number, required: true, min: 0 }, // naira
    condition: { type: String, enum: CONDITIONS, default: 'used' },
    location: { type: String, trim: true, maxlength: 120 },
    images: {
      type: [String],
      default: [],
      validate: [(arr) => arr.length <= 5, 'A listing can have at most 5 images'],
    },
    // Contact details are only shown to logged-in users.
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    contactPhone: { type: String, trim: true },
    status: { type: String, enum: LISTING_STATUSES, default: 'active', index: true },
    reportCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text' });
listingSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Listing', listingSchema);
