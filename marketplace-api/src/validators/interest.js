import { z } from 'zod';
import { REPORT_REASONS } from '../constants.js';

export const createInterestBody = z.object({
  message: z.string().trim().max(500).optional(),
});

export const createReportBody = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(500).optional(),
});
