import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Paper,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { CATEGORIES, LOCATIONS } from '../../utils/constants';
import type { ItemCreatePayload, ItemUpdatePayload, Item } from '../../types/item.types';

interface ItemFormProps {
  item?: Item | null;
  onSubmit: (data: ItemCreatePayload | ItemUpdatePayload) => void;
  loading?: boolean;
  mode: 'create' | 'edit';
}

const ItemForm: React.FC<ItemFormProps> = ({ item, onSubmit, loading = false, mode }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ItemCreatePayload>({
    defaultValues: {
      name: item?.name || '',
      sku: item?.sku || '',
      category: item?.category || '',
      quantity: item?.quantity || 0,
      location_id: item?.location_id || '',
      unit_price: item?.unit_price || 0,
      reorder_level: item?.reorder_level || 10,
    },
  });

  const handleFormSubmit = (data: ItemCreatePayload) => {
    if (mode === 'edit') {
      const { sku, ...updateData } = data;
      onSubmit(updateData as ItemUpdatePayload);
    } else {
      onSubmit(data);
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" mb={3}>
        {mode === 'create' ? 'New Item Details' : 'Edit Item Details'}
      </Typography>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Controller
              name="name"
              control={control}
              rules={{ required: 'Name is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Item Name"
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Controller
              name="sku"
              control={control}
              rules={{ required: 'SKU is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="SKU"
                  fullWidth
                  disabled={mode === 'edit'}
                  error={!!errors.sku}
                  helperText={errors.sku?.message || (mode === 'edit' ? 'SKU cannot be changed' : '')}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Controller
              name="category"
              control={control}
              rules={{ required: 'Category is required' }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.category}>
                  <InputLabel>Category</InputLabel>
                  <Select {...field} label="Category">
                    {CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Controller
              name="location_id"
              control={control}
              rules={{ required: 'Location is required' }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.location_id}>
                  <InputLabel>Location</InputLabel>
                  <Select {...field} label="Location">
                    {LOCATIONS.map((loc) => (
                      <MenuItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Controller
              name="quantity"
              control={control}
              rules={{ required: 'Quantity is required', min: { value: 0, message: 'Must be >= 0' } }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Quantity"
                  fullWidth
                  onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
                  error={!!errors.quantity}
                  helperText={errors.quantity?.message}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Controller
              name="unit_price"
              control={control}
              rules={{ required: 'Price is required', min: { value: 0.01, message: 'Must be > 0' } }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Unit Price"
                  fullWidth
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                  error={!!errors.unit_price}
                  helperText={errors.unit_price?.message}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Controller
              name="reorder_level"
              control={control}
              rules={{ required: 'Reorder level is required', min: { value: 0, message: 'Must be >= 0' } }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Reorder Level"
                  fullWidth
                  onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
                  error={!!errors.reorder_level}
                  helperText={errors.reorder_level?.message}
                />
              )}
            />
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={loading}>
                {loading ? 'Saving...' : mode === 'create' ? 'Create Item' : 'Update Item'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default ItemForm;
