import { useState, useEffect, useCallback } from 'react';
import { itemsApi } from '../api/itemsApi';
import type { Item, Pagination, DashboardStats, ItemCreatePayload, ItemUpdatePayload } from '../types/item.types';
import toast from 'react-hot-toast';

interface UseItemsParams {
  page?: number;
  limit?: number;
  location_id?: string;
  category?: string;
  low_stock?: boolean;
  search?: string;
}

export const useItems = (params: UseItemsParams = {}) => {
  const [items, setItems] = useState<Item[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await itemsApi.getItems(params);
      setItems(response.data);
      setPagination(response.pagination);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to fetch items';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [params.page, params.limit, params.location_id, params.category, params.low_stock, params.search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { items, pagination, loading, error, refetch: fetchItems };
};

export const useItem = (id: string) => {
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItem = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await itemsApi.getItem(id);
      setItem(response.data);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to fetch item';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  return { item, loading, error, refetch: fetchItem };
};

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await itemsApi.getStats();
      setStats(response.data);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to fetch stats';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
};

export const useItemMutations = () => {
  const [loading, setLoading] = useState(false);

  const createItem = async (data: ItemCreatePayload): Promise<Item | null> => {
    setLoading(true);
    try {
      const response = await itemsApi.createItem(data);
      toast.success('Item created successfully');
      return response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to create item';
      toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id: string, data: ItemUpdatePayload): Promise<Item | null> => {
    setLoading(true);
    try {
      const response = await itemsApi.updateItem(id, data);
      toast.success('Item updated successfully');
      return response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to update item';
      toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id: string): Promise<boolean> => {
    setLoading(true);
    try {
      await itemsApi.deleteItem(id);
      toast.success('Item deleted successfully');
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to delete item';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { createItem, updateItem, deleteItem, loading };
};
