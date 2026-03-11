import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import PageHeader from '../components/layout/PageHeader';
import ItemDetail from '../components/items/ItemDetail';
import ItemForm from '../components/items/ItemForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useItem, useItemMutations } from '../hooks/useItems';
import type { ItemUpdatePayload } from '../types/item.types';

const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { item, loading, error, refetch } = useItem(id || '');
  const { updateItem, deleteItem, loading: mutating } = useItemMutations();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleUpdate = async (data: ItemUpdatePayload) => {
    if (!id) return;
    const updated = await updateItem(id, data);
    if (updated) {
      setIsEditing(false);
      refetch();
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    const success = await deleteItem(id);
    if (success) {
      navigate('/items');
    }
  };

  if (loading) return <LoadingSpinner message="Loading item details..." />;
  if (error) return <ErrorAlert message={error} onRetry={refetch} />;
  if (!item) return <ErrorAlert message="Item not found" />;

  return (
    <Box>
      <PageHeader
        title={isEditing ? 'Edit Item' : 'Item Details'}
        subtitle={isEditing ? `Editing: ${item.name}` : item.sku}
        backPath="/items"
      />

      {isEditing ? (
        <ItemForm
          item={item}
          mode="edit"
          onSubmit={handleUpdate}
          loading={mutating}
        />
      ) : (
        <ItemDetail
          item={item}
          onEdit={() => setIsEditing(true)}
          onDelete={() => setShowDeleteDialog(true)}
        />
      )}

      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Item"
        message={`Are you sure you want to delete "${item.name}" (${item.sku})? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
        loading={mutating}
      />
    </Box>
  );
};

export default ItemDetailPage;
