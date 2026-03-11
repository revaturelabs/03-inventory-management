export const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'Inventory Management System';

export const ROLES = {
  ADMIN: 'admin',
  STORE_MANAGER: 'store_manager',
  STAFF: 'staff',
} as const;

export const ITEM_STATUSES = {
  AVAILABLE: 'available',
  LOW_STOCK: 'low_stock',
  OUT_OF_STOCK: 'out_of_stock',
} as const;

export const STATUS_LABELS: Record<string, string> = {
  available: 'Available',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
};

export const STATUS_COLORS: Record<string, 'success' | 'warning' | 'error'> = {
  available: 'success',
  low_stock: 'warning',
  out_of_stock: 'error',
};

export const CATEGORIES = [
  'Antibiotics',
  'Pain Relief',
  'Supplements',
  'Diabetes',
  'Gastrointestinal',
  'First Aid',
  'Cardiovascular',
  'Respiratory',
  'Dermatology',
  'Other',
];

export const LOCATIONS = [
  { id: 'LOC-001', name: 'Downtown Pharmacy' },
  { id: 'LOC-002', name: 'Westside Health Store' },
  { id: 'LOC-003', name: 'North Mall Pharmacy' },
];

export const PAGE_SIZES = [5, 10, 25, 50];
