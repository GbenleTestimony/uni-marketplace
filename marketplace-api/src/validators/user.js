import { z } from 'zod';
import { MODES } from '../constants.js';
import { phoneSchema } from './common.js';

export const updateMeBody = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: phoneSchema.nullable().optional(), // null clears the number
    lastMode: z.enum(MODES).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');
