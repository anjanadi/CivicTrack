// Each issue category is handled by one department.
export const CATEGORIES = {
  road_damage: { label: 'Damaged road', department: 'Roads' },
  garbage: { label: 'Overflowing garbage', department: 'Sanitation' },
  water_leak: { label: 'Water leakage', department: 'Water Supply' },
  drainage: { label: 'Blocked drainage', department: 'Drainage' },
  streetlight: { label: 'Broken streetlight', department: 'Electricity' },
  sanitation: { label: 'Poor sanitation', department: 'Sanitation' },
};

export const DEPARTMENTS = [...new Set(Object.values(CATEGORIES).map((c) => c.department))];

export const STATUSES = ['reported', 'assigned', 'in_progress', 'resolved', 'rejected'];
export const OPEN_STATUSES = ['reported', 'assigned', 'in_progress'];

// Which status an issue may move to from its current one.
// "assigned" is set only through the assign endpoint.
export const NEXT_STATUS = {
  reported: ['rejected'],
  assigned: ['in_progress'],
  in_progress: ['resolved'],
  resolved: [],
  rejected: [],
};

export const DUPLICATE_RADIUS_METERS = 100;
