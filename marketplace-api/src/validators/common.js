import { z } from 'zod';

export const idParam = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id'),
});

// Accepts +234 803 123 4567, 0803-123-4567, etc. Stored without spaces or dashes.
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s-]{7,16}$/, 'Enter a valid phone number')
  .transform((value) => value.replace(/[\s-]/g, ''));
