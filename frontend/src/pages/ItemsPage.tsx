import React, { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../components/layout/PageHeader';
import ItemList from '../components/items/ItemList';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import { useItems } from '../hooks/useItems';
import { useAuth } from '../context/AuthContext';

const ItemsPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [searchParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location_id: '',
    low_stock: searchParams.get('low_stock') === 'true',
  });

  const { items, pagination, loading, error, refetch } = useItems({
    page,
    limit,
    search: filters.search || undefined,
    category: filters.category || undefined,
    location_id: filters.location_id || undefined,
    low_stock: filters.low_stock || undefined,
  });

  const handleFilterChange = useCallback(
    (newFilters: Partial<typeof filters>) => {
      setFilters((prev) => ({ ...prev, ...newFilters }));
      setPage(1);
    },
    []
  );

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleLimitChange = useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  return (
    <Box>
      <PageHeader
        title="Inventory"
        subtitle="Manage inventory items across all locations"
        action={
          hasRole(['admin', 'store_manager'])
            ? {
                label: 'Add Item',
                onClick: () => navigate('/items/create'),
                icon: <AddIcon />,
              }
            : undefined
        }
      />

      {error && <ErrorAlert message={error} onRetry={refetch} />}

      {loading && !items.length ? (
        <LoadingSpinner message="Loading inventory..." />
      ) : (
        <ItemList
          items={items}
          pagination={pagination}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          onFilterChange={handleFilterChange}
          filters={filters}
        />
      )}
    </Box>
  );
};

export default ItemsPage;
