import { z } from 'zod';
import { phoneSchema } from './common.js';

export const signupBody = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  // bcrypt only uses the first 72 bytes, so cap there.
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  phone: phoneSchema.optional(),
});

export const loginBody = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(72),
});
