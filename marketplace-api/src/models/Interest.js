import mongoose from 'mongoose';

const interestSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Copied from the listing so a seller's inbox is a single indexed query.
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// One interest per buyer per listing.
interestSchema.index({ listing: 1, buyer: 1 }, { unique: true });

export default mongoose.model('Interest', interestSchema);
