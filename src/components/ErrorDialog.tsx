import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

interface ErrorDialogProps {
  errorKey: string | null;
  additionalMessage?: string | null;
  openDialog: boolean;
  onClose: () => void;
}

const ErrorDialog = ({ errorKey, additionalMessage = null, openDialog, onClose }: ErrorDialogProps) => {
  const { t } = useTranslation();
  return (
    <Dialog open={openDialog} onClose={() => onClose()}>
      <DialogTitle color="error">{t('common.error.title')}</DialogTitle>
      <DialogContent>{errorKey ? t(errorKey) : ''}</DialogContent>
      {additionalMessage && <DialogContent>{additionalMessage}</DialogContent>}
      <DialogActions>
        <Button onClick={() => onClose()} color="primary" autoFocus>
          {t('buttons.ok')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ErrorDialog;
