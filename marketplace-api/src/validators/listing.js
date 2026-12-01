import { z } from 'zod';
import { CATEGORIES, CONDITIONS } from '../constants.js';
import { phoneSchema } from './common.js';

// Image URLs come from your upload service (e.g. Cloudinary). Only https is
// allowed so values like "javascript:..." can never be stored.
const imageUrl = z
  .string()
  .url()
  .max(500)
  .refine((url) => url.startsWith('https://'), 'Image URLs must use https');

export const createListingBody = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(CATEGORIES),
  price: z.coerce.number().min(0).max(1_000_000_000),
  condition: z.enum(CONDITIONS).optional(),
  location: z.string().trim().max(120).optional(),
  images: z.array(imageUrl).max(5).optional(),
  // Defaults to the seller's account email when omitted.
  contactEmail: z.string().trim().toLowerCase().email().optional(),
  contactPhone: phoneSchema.optional(),
});

export const updateListingBody = createListingBody
  .partial()
  .extend({ status: z.enum(['active', 'sold']).optional() })
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

export const listQuery = z.object({
  category: z.enum(CATEGORIES).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
});
