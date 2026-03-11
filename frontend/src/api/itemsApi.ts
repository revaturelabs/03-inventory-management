import axiosInstance from './axiosInstance';
import type {
  Item,
  ItemCreatePayload,
  ItemUpdatePayload,
  ItemsResponse,
  ItemResponse,
  DashboardStats,
} from '../types/item.types';

export const itemsApi = {
  getItems: async (params?: {
    page?: number;
    limit?: number;
    location_id?: string;
    category?: string;
    low_stock?: boolean;
    search?: string;
  }): Promise<ItemsResponse> => {
    const response = await axiosInstance.get<ItemsResponse>('/items', { params });
    return response.data;
  },

  getItem: async (id: string): Promise<ItemResponse> => {
    const response = await axiosInstance.get<ItemResponse>(`/items/${id}`);
    return response.data;
  },

  createItem: async (data: ItemCreatePayload): Promise<ItemResponse> => {
    const response = await axiosInstance.post<ItemResponse>('/items', data);
    return response.data;
  },

  updateItem: async (id: string, data: ItemUpdatePayload): Promise<ItemResponse> => {
    const response = await axiosInstance.put<ItemResponse>(`/items/${id}`, data);
    return response.data;
  },

  deleteItem: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await axiosInstance.delete(`/items/${id}`);
    return response.data;
  },

  getStats: async (): Promise<{ success: boolean; data: DashboardStats }> => {
    const response = await axiosInstance.get('/items/stats');
    return response.data;
  },
};
