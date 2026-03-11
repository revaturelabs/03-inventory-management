import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import PageHeader from '../components/layout/PageHeader';
import ItemForm from '../components/items/ItemForm';
import { useItemMutations } from '../hooks/useItems';
import type { ItemCreatePayload } from '../types/item.types';

const CreateItemPage: React.FC = () => {
  const navigate = useNavigate();
  const { createItem, loading } = useItemMutations();

  const handleSubmit = async (data: ItemCreatePayload) => {
    const item = await createItem(data);
    if (item) {
      navigate(`/items/${item.id}`);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Add New Item"
        subtitle="Create a new inventory item"
        backPath="/items"
      />
      <ItemForm mode="create" onSubmit={handleSubmit} loading={loading} />
    </Box>
  );
};

export default CreateItemPage;
