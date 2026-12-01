export const CATEGORIES = [
  'mattresses-beds', 'devices', 'clothes', 'perfumes-deodorants',
  'hangers', 'bags', 'food', 'other',
] as const;
export const CONDITIONS = ['new', 'like-new', 'used', 'not-applicable'] as const;
export const LISTING_STATUSES = ['active', 'sold', 'hidden'] as const;
export const REPORT_REASONS = ['scam', 'prohibited-item', 'wrong-category', 'spam', 'other'] as const;
export const MODES = ['buyer', 'seller'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Condition = (typeof CONDITIONS)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type ReportReason = (typeof REPORT_REASONS)[number];
export type Mode = (typeof MODES)[number];