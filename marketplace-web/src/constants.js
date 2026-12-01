export const CATEGORIES = [
  { value: 'mattresses-beds', label: 'Mattresses & beds' },
  { value: 'devices', label: 'Devices' },
  { value: 'clothes', label: 'Clothes' },
  { value: 'perfumes-deodorants', label: 'Perfumes & deodorants' },
  { value: 'hangers', label: 'Hangers' },
  { value: 'bags', label: 'Bags' },
  { value: 'food', label: 'Food' },
  { value: 'other', label: 'Other' },
];

export const CONDITIONS = [
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like new' },
  { value: 'used', label: 'Used' },
  { value: 'not-applicable', label: 'Not applicable' },
];

export const REPORT_REASONS = [
  { value: 'scam', label: 'Scam or fraud' },
  { value: 'prohibited-item', label: 'Prohibited item' },
  { value: 'wrong-category', label: 'Wrong category' },
  { value: 'spam', label: 'Spam' },
  { value: 'other', label: 'Other' },
];

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value;

export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
