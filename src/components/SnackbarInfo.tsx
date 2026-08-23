import React from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Snackbar } from '@mui/material';

interface SnackbarInfoProps {
  msgKey: string | null;
  params?: Record<string, unknown> | null;
  openDialog: boolean;
  onClose: () => void;
}

const SnackbarInfo = ({ msgKey = '', params = null, openDialog, onClose }: SnackbarInfoProps) => {
  const { t } = useTranslation();
  return (
    <Snackbar
      open={openDialog}
      autoHideDuration={2000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert onClose={onClose} severity="success" sx={{ width: '100%' }}>
        {msgKey ? (params ? t(msgKey, params) : t(msgKey)) : ''}
      </Alert>
    </Snackbar>
  );
};

export default SnackbarInfo;
