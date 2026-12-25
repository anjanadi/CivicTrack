// Display labels. Keys must match server/src/constants.js.
export const CATEGORY_LABELS = {
  road_damage: 'Damaged road',
  garbage: 'Overflowing garbage',
  water_leak: 'Water leakage',
  drainage: 'Blocked drainage',
  streetlight: 'Broken streetlight',
  sanitation: 'Poor sanitation',
};

export const DEPARTMENTS = ['Roads', 'Sanitation', 'Water Supply', 'Drainage', 'Electricity'];

export const STATUS_LABELS = {
  reported: 'Reported',
  assigned: 'Assigned',
  in_progress: 'In progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

export const STATUS_COLORS = {
  reported: '#c2410c',
  assigned: '#7c3aed',
  in_progress: '#1d4ed8',
  resolved: '#15803d',
  rejected: '#6b7280',
};

// Map start position (Bhubaneswar). Change it for another city.
export const DEFAULT_CENTER = [20.2961, 85.8245];
