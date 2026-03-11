import React from 'react';
import { Chip } from '@mui/material';
import { STATUS_LABELS, STATUS_COLORS } from '../../utils/constants';

interface StatusChipProps {
  status: string;
  size?: 'small' | 'medium';
}

const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'small' }) => {
  return (
    <Chip
      label={STATUS_LABELS[status] || status}
      color={STATUS_COLORS[status] || 'default'}
      size={size}
      variant="filled"
    />
  );
};

export default StatusChip;
