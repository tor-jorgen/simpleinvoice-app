import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, Grid } from '@mui/material';
import { replaceArguments } from '../utils/textUtils.ts';
import CollapsibleTextField from './CollapsibleTextField.tsx';

interface DeleteDialogProps {
  what: string;
  openDialog: boolean;
  onClose: () => void;
  onDelete: (message?: string) => void;
}

const DeleteDialog = ({ what, openDialog, onClose, onDelete }: DeleteDialogProps) => {
  const { t } = useTranslation();
  const [comment, setComment] = useState<string>('');
  const [commentExpanded, setCommentExpanded] = useState(false);

  const handleDelete = () => {
    onDelete(comment);
    setComment('');
    setCommentExpanded(false);
  };

  const handleClose = () => {
    onClose();
    setComment('');
    setCommentExpanded(false);
  };

  return (
    <Dialog open={openDialog} onClose={onClose}>
      <DialogTitle>{t('common.delete.title')}</DialogTitle>
      <DialogContent>
        <Container>
          <Grid container spacing={2}>
            <Grid>{replaceArguments(t('common.delete.confirm'), [what])}</Grid>
            <Grid size={{ xs: 12 }}>
              <CollapsibleTextField
                value={comment}
                onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                onTextChanged={setComment}
                expanded={commentExpanded}
                label={t('common.delete.comment')}
                rows={4}
              />
            </Grid>
          </Grid>
        </Container>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>{t('buttons.cancel')}</Button>
        <Button onClick={handleDelete} color="error">
          {t('buttons.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteDialog;
