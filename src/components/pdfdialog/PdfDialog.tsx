import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface PdfDialogProps {
  titleKey: string;
  pdfDocumentUrl: string | null;
  onClose: () => void;
}

const PdfDialog = ({ titleKey, pdfDocumentUrl, onClose }: PdfDialogProps) => {
  const { t } = useTranslation();

  const onClick = () => {
    if (pdfDocumentUrl != null) {
      URL.revokeObjectURL(pdfDocumentUrl);
    }
    if (onClose) {
      onClose();
    }
  };
  return (
    <>
      <Dialog
        open={pdfDocumentUrl != null}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              resize: 'both',
              overflow: 'auto',
              minWidth: '300px',
              minHeight: '1000px',
            },
          },
        }}
      >
        <DialogTitle>{t(titleKey)}</DialogTitle>
        <DialogContent sx={{ height: '80vh', p: 0 }}>
          <iframe src={pdfDocumentUrl || undefined} width="100%" height="100%" title="document" />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClick}>{t('buttons.close')}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PdfDialog;
