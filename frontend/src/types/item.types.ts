export interface Item {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  location_id: string;
  unit_price: number;
  reorder_level: number;
  status: 'available' | 'low_stock' | 'out_of_stock';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ItemCreatePayload {
  name: string;
  sku: string;
  category: string;
  quantity: number;
  location_id: string;
  unit_price: number;
  reorder_level: number;
}

export interface ItemUpdatePayload {
  name?: string;
  category?: string;
  quantity?: number;
  location_id?: string;
  unit_price?: number;
  reorder_level?: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ItemsResponse {
  success: boolean;
  message: string;
  data: Item[];
  pagination: Pagination;
}

export interface ItemResponse {
  success: boolean;
  message: string;
  data: Item;
}

export interface DashboardStats {
  total_items: number;
  low_stock_count: number;
  out_of_stock_count: number;
  available_count: number;
  categories: string[];
  locations: string[];
  category_count: number;
  location_count: number;
}
