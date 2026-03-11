import React from 'react';
import {
  Paper,
  Grid,
  Typography,
  Divider,
  Box,
  Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import StatusChip from '../common/StatusChip';
import { formatCurrency, formatDate, getLocationName } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import type { Item } from '../../types/item.types';

interface ItemDetailProps {
  item: Item;
  onEdit: () => void;
  onDelete: () => void;
}

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Box mb={2}>
    <Typography variant="caption" color="text.secondary" display="block">
      {label}
    </Typography>
    <Typography variant="body1">{value}</Typography>
  </Box>
);

const ItemDetail: React.FC<ItemDetailProps> = ({ item, onEdit, onDelete }) => {
  const { hasRole } = useAuth();

  return (
    <Paper sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h5">{item.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            SKU: {item.sku}
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          {hasRole(['admin', 'store_manager']) && (
            <Button variant="outlined" startIcon={<EditIcon />} onClick={onEdit}>
              Edit
            </Button>
          )}
          {hasRole(['admin']) && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={onDelete}
            >
              Delete
            </Button>
          )}
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <DetailRow label="Category" value={item.category} />
          <DetailRow label="Location" value={getLocationName(item.location_id)} />
          <DetailRow
            label="Status"
            value={<StatusChip status={item.status} size="medium" />}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DetailRow label="Quantity" value={item.quantity.toString()} />
          <DetailRow label="Unit Price" value={formatCurrency(item.unit_price)} />
          <DetailRow label="Reorder Level" value={item.reorder_level.toString()} />
        </Grid>
        <Grid item xs={12}>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <DetailRow label="Total Value" value={formatCurrency(item.quantity * item.unit_price)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DetailRow label="Created" value={formatDate(item.created_at)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DetailRow label="Last Updated" value={formatDate(item.updated_at)} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default ItemDetail;
