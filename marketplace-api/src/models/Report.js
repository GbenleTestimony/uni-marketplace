import mongoose from 'mongoose';
import { REPORT_REASONS } from '../constants.js';

const reportSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// One report per user per listing.
reportSchema.index({ listing: 1, reporter: 1 }, { unique: true });

export default mongoose.model('Report', reportSchema);
