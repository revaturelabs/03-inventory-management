import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import ConstructionIcon from '@mui/icons-material/Construction';
import PageHeader from '../components/layout/PageHeader';

interface ComingSoonPageProps {
  title: string;
}

const ComingSoonPage: React.FC<ComingSoonPageProps> = ({ title }) => {
  return (
    <Box>
      <PageHeader title={title} />
      <Paper sx={{ p: 6, textAlign: 'center' }}>
        <ConstructionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Coming Soon
        </Typography>
        <Typography variant="body1" color="text.secondary">
          The {title} feature is currently under development and will be available in a future release.
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={2}>
          Status: 501 - Not Implemented
        </Typography>
      </Paper>
    </Box>
  );
};

export default ComingSoonPage;
