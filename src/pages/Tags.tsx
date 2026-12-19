import React, { ChangeEvent, SubmitEvent, useEffect, useRef, useState } from 'react';
import { Box, Button, Container, FormControlLabel, Grid, Switch, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import { handleUpdate, upsertArray } from '../utils/stateUtils.ts';
import useTags, { deleteTag, upsertTag } from '../api/tag/tag.ts';
import { focusItem } from '../utils/domUtil.ts';
import RequiredLabel from '../components/RequiredLabel.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import DeleteDialog from '../components/DeleteDialog.tsx';
import ErrorCode from '../model/ErrorCodes.ts';
import { isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import Tag, { editCopyTag } from '../model/Tag.ts';
import DeleteDialogDef from '../model/DeleteDialogDef.ts';
import DialogDef from '../model/DialogDef.ts';
import Identifiable from '../model/Identifiable.ts';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import Header from '../components/Header.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';
import { parseInteger } from '../utils/numberUtils.ts';
import { getRequired } from '../utils/propertyUtil.ts';
import { apiHasError } from '../api/api.ts';
import CollapsibleTextField from '../components/CollapsibleTextField.tsx';

const columns: Column[] = [
  {
    id: 'name',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'tags.table.name',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'active',
    type: CellType.SWITCH,
    disablePadding: false,
    label: 'tags.table.active',
    align: Align.LEFT,
    filterable: true,
    tooltips: { on: 'tags.table.active_tooltip', off: 'tags.table.inactive_tooltip' },
  },
  {
    id: 'actions',
    type: CellType.ACTIONS,
    disablePadding: false,
    label: 'tags.table.actions',
    align: Align.LEFT,
    filterable: false,
  },
];

interface TagRow extends Identifiable {
  id: string;
  name: string;
  inactive: boolean;
}

const initialFormState: Tag = {
  id: '',
  name: '',
  inactive: false,
};

interface ErrorDef {
  name?: boolean;
}

const initialDeleteDialog: DeleteDialogDef = { open: false, id: null, name: null };

const NO_OF_ROWS_PER_PAGE = 'tags.noOfRowsPerPage';

function Tags() {
  const { t } = useTranslation();

  const { values: tags, loading, error: loadError, setValues: setTags } = useTags(false);
  const [formData, setFormData] = useState<Tag>(initialFormState);
  const [comment, setComment] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<ErrorDef>({});
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogDef>(initialDeleteDialog);
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);
  const nameInputRef = useRef(null);
  const [shouldFocusName, setShouldFocusName] = useState(true);
  const noOfRosPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);
  const [commentExpanded, setCommentExpanded] = useState(false);

  useEffect(() => {
    if (shouldFocusName) {
      focusItem(nameInputRef);
      setTimeout(() => setShouldFocusName(false), 0);
    }
  }, [shouldFocusName]);

  const toTagList = (): Row<TagRow>[] => {
    return tags
      ? tags.map((tag) => {
          return {
            id: tag.id,
            name: tag.name,
            inactive: tag.inactive,
            actions: {
              view: false,
              edit: true,
              delete: true,
              doc: false,
            },
          };
        })
      : [];
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    handleUpdate(setFormData, e.target.name as keyof Tag, e.target.value);
  };

  const handleSwitchToggle = (e: ChangeEvent<HTMLInputElement>) => {
    handleUpdate(setFormData, e.target.name as keyof Tag, e.target.checked);
  };

  const validate = (): boolean => {
    const newErrors: ErrorDef = {};
    if (!formData.name) newErrors.name = true;
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const upsert = async (tag: Tag, id: string | null, setInitialState: boolean) => {
    setIdDisabledRow(id);
    try {
      const response = await upsertTag(tag, id, comment);
      if (!response.ok) {
        setErrorDialog({ open: true, messageKey: id ? 'tags.error.update' : 'tags.error.create' });
        return;
      }

      if (id) {
        setEditingId(null);
      }
      upsertArray(setTags, response.item);
      if (setInitialState) {
        setFormData(initialFormState);
        setShouldFocusName(true);
      }
    } catch (error) {
      console.error('Failed to create/update tag:', error);
      setErrorDialog({ open: true, messageKey: id ? 'tags.error.update' : 'tags.error.create' });
    } finally {
      setIdDisabledRow(null);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    closeErrorDialog();
    if (!validate()) return;
    await upsert(formData, editingId, true);
  };

  const getTag = (id: string) => {
    return tags.find((i) => i.id === id);
  };

  const handleEdit = (id: string) => {
    setFormData(editCopyTag(getRequired('tag', getTag(id))));
    setComment('');
    setCommentExpanded(false);
    setEditingId(id);
    setShouldFocusName(true);
  };

  const handleClear = () => {
    setFormData(initialFormState);
    setComment('');
    setCommentExpanded(false);
    setEditingId(null);
    setErrors({});
    setShouldFocusName(true);
  };

  const handleListActiveToggle = (id: string) => {
    const tag = getRequired('tag', getTag(id));
    const updated = { ...tag, inactive: !tag.inactive };
    // Set initial state if we updated the one we are editing (editingId === id)
    upsert(updated, id, editingId === id).then();
  };

  const handleDelete = async (message?: string) => {
    if (!deleteDialog.id) return;
    const response = await deleteTag(deleteDialog.id, message);
    if (response.ok) {
      setTags(tags.filter((tag) => tag.id !== deleteDialog.id));
      setFormData(initialFormState);
      setEditingId(null);
      setShouldFocusName(true);
    } else if (apiHasError(response, ErrorCode.FOREIGN_KEY_VIOLATION)) {
      setErrorDialog({ open: true, messageKey: 'tags.delete.failed_foreign_key' });
    } else {
      setErrorDialog({ open: true, messageKey: 'tags.delete.failed' });
    }
    closeDeleteDialog();
  };

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog(initialDeleteDialog);
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  return (
    <Container maxWidth="md">
      <PointerEventsCapturer captureEvents={loadError} />
      <Header
        isLoading={loading}
        isError={loadError}
        titleKey="tags.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={loadError}>
        <Typography variant="h5" sx={{ mb: 4 }} gutterBottom>
          {editingId === null ? t('tags.register') : t('tags.edit')}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 10, sm: 5 }}>
              <TextField
                name="name"
                label={RequiredLabel({ label: t('tags.form.name') })}
                value={formData.name}
                onChange={handleInputChange}
                fullWidth
                error={!!errors.name}
                helperText={errors.name ? t('common.required') : t('tags.form.name_help')}
                disabled={loadError}
                inputRef={nameInputRef}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 4 }}>
              <FormControlLabel
                control={
                  <Switch
                    name="inactive"
                    checked={formData.inactive}
                    onChange={handleSwitchToggle}
                    color="primary"
                    disabled={loadError}
                  />
                }
                label={t('tags.form.inactive')}
                sx={{ ml: 2, flexShrink: 0 }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12 }}>
              <CollapsibleTextField
                value={comment}
                onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                onTextChanged={setComment}
                expanded={commentExpanded}
                label={editingId !== null ? t('households.form.update_comment') : t('households.form.create_comment')}
                rows={4}
              />
            </Grid>
          </Grid>

          <Grid sx={{ mt: 2 }}>
            <Button variant="contained" color="primary" type="submit" sx={{ mr: 2 }} disabled={loadError}>
              {editingId === null ? t('tags.form.create') : t('tags.form.update')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleClear} disabled={loadError}>
              {t('buttons.clear')}
            </Button>
          </Grid>
        </form>
      </OpaqueBox>

      <Box sx={{ mx: 'auto', mt: 2 }}>
        <EnhancedTable
          header={t('tags.table.header.title')}
          columns={columns}
          rows={toTagList()}
          shouldFilterActive={true}
          activeColumnNane={'inactive'}
          activeColumnIsNegated={true}
          initialOrderBy={'name'}
          initialOrder={Order.DESCENDING}
          isDisabled={loadError}
          idDisabledRow={idDisabledRow}
          canEdit={(_) => true}
          onEdit={handleEdit}
          canDelete={(_) => true}
          onDelete={openDeleteDialog}
          onActivateToggle={handleListActiveToggle}
          onSelected={(_) => {}}
          defaultRowPerPage={noOfRosPerPage}
          onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
        />
      </Box>

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />

      <DeleteDialog
        what={deleteDialog.name || ''}
        openDialog={deleteDialog.open}
        onClose={closeDeleteDialog}
        onDelete={handleDelete}
      />
    </Container>
  );
}

export default Tags;
