import React from 'react';
import { Alert, AlertTitle, Button, Box } from '@mui/material';

interface ErrorAlertProps {
  message: string;
  title?: string;
  onRetry?: () => void;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  title = 'Error',
  onRetry,
}) => {
  return (
    <Box my={2}>
      <Alert
        severity="error"
        action={
          onRetry ? (
            <Button color="inherit" size="small" onClick={onRetry}>
              Retry
            </Button>
          ) : undefined
        }
      >
        <AlertTitle>{title}</AlertTitle>
        {message}
      </Alert>
    </Box>
  );
};

export default ErrorAlert;
