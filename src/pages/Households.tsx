import React, { ChangeEvent, SubmitEvent, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  SelectChangeEvent,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TagControl from '../components/TagControl.tsx';
import useHouseholds, { deleteHousehold, upsertHousehold } from '../api/household/household.ts';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import {
  handleAddToArray,
  handleAddToStateArray,
  handleRemoveFromArray,
  handleReplaceArray,
  handleReplaceArrayItem,
  handleUpdate,
  handleUpdateArray,
  upsertArray,
} from '../utils/stateUtils.ts';
import { focusItem } from '../utils/domUtil.ts';
import RequiredLabel from '../components/RequiredLabel.tsx';
import DeleteDialog from '../components/DeleteDialog.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import ErrorCode from '../model/ErrorCodes.ts';
import { isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import Person from '../model/Person.ts';
import Identifiable from '../model/Identifiable.ts';
import Household, { editCopyHousehold } from '../model/Household.ts';
import DeleteDialogDef from '../model/DeleteDialogDef.ts';
import DialogDef from '../model/DialogDef.ts';
import { ComponentType } from '../components/ComponentType.ts';
import Tag from '../model/Tag.ts';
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
    label: 'households.table.name',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'address',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.address',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'address2',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.address2',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'zipCode',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.zip_code',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'city',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.city',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'persons',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.persons',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'tags',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'households.table.tags',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'active',
    type: CellType.SWITCH,
    disablePadding: false,
    label: 'households.table.active',
    align: Align.LEFT,
    filterable: true,
    tooltips: { on: 'households.table.active_tooltip', off: 'households.table.inactive_tooltip' },
  },
  {
    id: 'actions',
    type: CellType.ACTIONS,
    disablePadding: false,
    label: 'invoices.table.actions',
    align: Align.LEFT,
    filterable: false,
  },
];

interface HouseholdRow extends Identifiable {
  id: string;
  name: string;
  address: string;
  address2: string | null;
  zipCode: string;
  city: string;
  country: string | null;
  inactive: boolean;
  persons: string[];
  tags: string[];
  actions: {
    edit: boolean;
    delete: boolean;
    doc: boolean;
  };
}

const initialPerson: Person = {
  id: '',
  firstName: '',
  lastName: '',
  emailAddress: '',
  phoneNumber: '',
};

const initialHousehold: Household = {
  id: '',
  name: '',
  address: '',
  address2: '',
  zipCode: '',
  city: '',
  country: '',
  persons: [initialPerson],
  tags: [],
  inactive: false,
};

const requiredFields = {
  household: ['address', 'zipCode', 'city'],
  person: ['firstName', 'lastName'],
};

interface ErrorDef {
  address?: boolean;
  zipCode?: boolean;
  city?: boolean;
  [key: string]: boolean | undefined;
}

const initialDeleteDialog: DeleteDialogDef = { open: false, id: null, name: null };

const NO_OF_ROWS_PER_PAGE = 'households.noOfRowsPerPage';

function Households() {
  const { t } = useTranslation();
  const location = useLocation();

  const navigate = useNavigate();
  const [formData, setFormData] = useState<Household>(initialHousehold);
  const [comment, setComment] = useState<string>('');
  const [errors, setErrors] = useState<ErrorDef>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogDef>(initialDeleteDialog);
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);
  const nameInputRef = useRef(null);
  const [shouldFocusName, setShouldFocusName] = useState<boolean>(true);
  const personFirstNameInputRef = useRef<HTMLInputElement[]>([]);
  const [shouldFocusPersonFirstName, setShouldFocusPersonFirstName] = useState<boolean>(false);
  const isInitialized = useRef(false);
  const [commentExpanded, setCommentExpanded] = useState(false);

  let initiallyLimited = false;
  // Check if page was opened with a limited set of households
  const householdsIds = location.state?.ids || [];
  if (householdsIds.length > 0) {
    if (!selectedItems || selectedItems.length === 0) {
      setSelectedItems(householdsIds);
      // initiallyLimited.current = true;
      initiallyLimited = true;
    }
  }

  const {
    values: households,
    loading,
    error: loadError,
    setValues: setHouseholds,
  } = useHouseholds(false, selectedItems);

  const noOfRosPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);

  const singleHouseholdSelected = selectedItems?.length == 1;

  // Set initial form data if there is only one selected household
  // isInitialized is needed, because households is an array and it changes every time
  useEffect(() => {
    if (!isInitialized.current && singleHouseholdSelected && households.length > 0) {
      // Invoices have been fetched
      const firstHouseholdId: string = households[0]?.id || '';
      const household = households.find((household) => household.id === firstHouseholdId);
      setFormData(editCopyHousehold(getRequired('household', household)));
      setEditingId(firstHouseholdId);
      isInitialized.current = true;
    }
  }, [singleHouseholdSelected, households, formData]);

  useEffect(() => {
    if (shouldFocusName) {
      focusItem(nameInputRef);
      setTimeout(() => setShouldFocusName(false), 0);
    } else if (shouldFocusPersonFirstName) {
      focusItem(personFirstNameInputRef);
      setTimeout(() => setShouldFocusPersonFirstName(false), 0);
    }
  }, [shouldFocusName, shouldFocusPersonFirstName]);

  const toHouseholdList = (): Row<HouseholdRow>[] => {
    return households
      ? households.map((household: Household) => {
          return {
            id: household.id,
            name: household.name || '',
            address: household.address,
            address2: household.address2,
            zipCode: household.zipCode,
            city: household.city,
            country: household.country,
            inactive: household.inactive,
            persons: household.persons.map((person) => `${person.firstName} ${person.lastName}`),
            tags: household.tags.map((tag) => tag.name),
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

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent) => {
    handleUpdate(setFormData, e.target.name as keyof Household, e.target.value);
  };

  const handleInactiveToggle = (e: ChangeEvent<HTMLInputElement>) => {
    handleUpdate(setFormData, e.target.name as keyof Household, e.target.checked);
  };

  const updatePerson = (idx: number, e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    handleUpdateArray(setFormData, 'persons', idx, e.target.name as keyof Person, e.target.value);
  };

  const addPerson = () => {
    handleAddToArray(setFormData, 'persons', initialPerson);
    setShouldFocusPersonFirstName(true);
  };

  const removePerson = (idx: number) => {
    handleRemoveFromArray(setFormData, 'persons', idx);
  };

  const handleTagsChanged = (_type: ComponentType, name: string, value: Tag[]) => {
    handleReplaceArray(setFormData, name as keyof Household, value);
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    requiredFields.household.forEach((field) => {
      if (!formData[field as keyof Household]) {
        newErrors[field] = true;
      }
    });
    formData.persons.forEach((person, idx) => {
      requiredFields.person.forEach((field) => {
        if (!person[field as keyof Person]) {
          newErrors[`person-${idx}-${field}`] = true;
        }
      });
    });
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const upsert = async (household: Household, id: string | null, cleanup: boolean) => {
    setIdDisabledRow(id);
    try {
      const response = await upsertHousehold(household, id, comment);
      if (!response.ok) {
        setErrorDialog({ open: true, messageKey: id ? 'households.error.update' : 'households.error.create' });
        return;
      }

      if (selectedItems.length > 0 && !id) {
        // A new household was saved and the households to show were restricted initially, so add to the restricted list
        handleAddToStateArray(setSelectedItems, response.item.id);
      }

      if (id) {
        // Handle updated household
        setEditingId(null);
      }
      upsertArray(setHouseholds, response.item);
      if (cleanup) {
        setFormData(initialHousehold);
        setShouldFocusName(true);
        setErrors({});
      }
    } catch (error) {
      console.error('Failed to create/update household:', error);
      setErrorDialog({ open: true, messageKey: id ? 'households.error.update' : 'households.error.create' });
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

  const getHousehold = (id: string) => {
    return households.find((household) => household.id === id);
  };

  const handleEdit = (id: string) => {
    setFormData(editCopyHousehold(getRequired('household', getHousehold(id))));
    setComment('');
    setCommentExpanded(false);
    setEditingId(id);
    setShouldFocusName(true);
  };

  const handleClear = () => {
    setFormData(initialHousehold);
    setComment('');
    setCommentExpanded(false);
    setEditingId(null);
    setErrors({});
    setShouldFocusName(true);
  };

  const handleListActiveToggle = (id: string) => {
    const household = getRequired('household', getHousehold(id));
    const updated = { ...household, inactive: !household.inactive };
    // Cleanup if we updated the one we are editing
    upsert(updated, id, editingId === id).then();
  };

  const handleDelete = async (message?: string) => {
    if (!deleteDialog.id) return;
    const response = await deleteHousehold(deleteDialog.id, message);
    if (response.ok) {
      setHouseholds(households.filter((household) => household.id !== deleteDialog.id));
      setFormData(initialHousehold);
      setEditingId(null);
      setShouldFocusName(true);
    } else if (apiHasError(response, ErrorCode.FOREIGN_KEY_VIOLATION)) {
      setErrorDialog({ open: true, messageKey: 'households.delete.failed_foreign_key' });
    } else {
      setErrorDialog({ open: true, messageKey: 'households.delete.failed' });
    }
    closeDeleteDialog();
  };

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, id: null, name: null });
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const handleClearLastPerson = () => {
    handleReplaceArrayItem(setFormData, 'persons', formData.persons.length - 1, { ...initialPerson });
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  const handleLoadAll = () => {
    setSelectedItems([]);
    navigate(`/households/`, { state: {} });
  };

  return (
    <Container maxWidth="lg">
      <PointerEventsCapturer captureEvents={loadError} />
      <Header
        isLoading={loading}
        isError={loadError}
        titleKey="households.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={loadError}>
        <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
          {editingId ? t('households.edit') : t('households.register')}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 8, sm: 4 }}>
              <TextField
                label={t('households.form.name')}
                helperText={t('households.form.name_help')}
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                disabled={loadError}
                inputRef={nameInputRef}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 4 }}>
              <TextField
                label={RequiredLabel({ label: t('households.form.address') })}
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                error={!!errors.address}
                helperText={errors.address ? t('common.required') : ''}
                disabled={loadError}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 4 }}>
              <TextField
                label={<span>{t('households.form.address2')}</span>}
                name="address2"
                value={formData.address2}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                disabled={loadError}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField
                label={RequiredLabel({ label: t('households.form.zip_code') })}
                name="zipCode"
                value={formData.zipCode}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                error={!!errors.zipCode}
                helperText={errors.zipCode ? t('common.required') : ''}
                disabled={loadError}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 4 }}>
              <TextField
                label={RequiredLabel({ label: t('households.form.city') })}
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                error={!!errors.city}
                helperText={errors.city ? t('common.required') : ''}
                disabled={loadError}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 4 }}>
              <TextField
                label={t('households.form.country')}
                name="country"
                fullWidth
                value={formData.country}
                onChange={handleInputChange}
                margin="normal"
                disabled={loadError}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TagControl
                disabled={loadError}
                label={t('households.form.tags')}
                selectedTags={formData.tags}
                onChange={handleTagsChanged}
              />
            </Grid>
            {/* flex will center the switch vertically */}
            <Grid size={{ xs: 4, sm: 2 }} sx={{ display: 'flex' }}>
              <FormControlLabel
                control={
                  <Switch
                    name={'inactive'}
                    checked={formData.inactive}
                    onChange={(e) => handleInactiveToggle(e)}
                    color="primary"
                    disabled={loadError}
                  />
                }
                label={t('households.form.inactive')}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" sx={{ mb: 2 }}>
            {t('households.form.persons.header')}
          </Typography>

          <Grid container spacing={2}>
            {formData.persons.length === 0
              ? null
              : formData.persons.map((person, idx) => (
                  <Grid container key={person.id || idx}>
                    <Grid size={{ xs: 10, sm: 5 }}>
                      <TextField
                        label={RequiredLabel({ label: t('households.form.persons.first_name') })}
                        name="firstName"
                        value={person.firstName}
                        onChange={(e) => updatePerson(idx, e)}
                        fullWidth
                        error={!!errors[`person-${idx}-firstName`]}
                        helperText={errors[`person-${idx}-firstName`] ? t('common.required') : ''}
                        disabled={loadError}
                        inputRef={(el) => (personFirstNameInputRef.current[idx] = el)}
                      />
                    </Grid>
                    <Grid size={{ xs: 10, sm: 5 }}>
                      <TextField
                        label={RequiredLabel({ label: t('households.form.persons.last_name') })}
                        name="lastName"
                        value={person.lastName}
                        onChange={(e) => updatePerson(idx, e)}
                        fullWidth
                        error={!!errors[`person-${idx}-lastName`]}
                        helperText={errors[`person-${idx}-lastName`] ? t('common.required') : ''}
                        disabled={loadError}
                      />
                    </Grid>
                    <Grid size={{ xs: 10, sm: 5 }}>
                      <TextField
                        label={t('households.form.persons.email')}
                        name="emailAddress"
                        value={person.emailAddress}
                        onChange={(e) => updatePerson(idx, e)}
                        fullWidth
                        disabled={loadError}
                      />
                    </Grid>
                    <Grid size={{ xs: 10, sm: 5 }}>
                      <TextField
                        label={t('households.form.persons.phone')}
                        name="phoneNumber"
                        value={person.phoneNumber}
                        onChange={(e) => updatePerson(idx, e)}
                        fullWidth
                        disabled={loadError}
                      />
                    </Grid>
                    <Grid sx={{ display: 'flex' }}>
                      <Tooltip title={t('households.form.persons.delete_tooltip')}>
                        <IconButton onClick={() => removePerson(idx)} sx={{ ml: 1 }} disabled={loadError}>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Grid>
                  </Grid>
                ))}
          </Grid>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                color="primary"
                onClick={addPerson}
                disabled={loadError}
              >
                {t('households.form.persons.add')}
              </Button>
            </Grid>
            <Grid>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleClearLastPerson}
                disabled={formData.persons.length === 0 || loadError}
              >
                {t('households.form.persons.clear')}
              </Button>
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mt: 2, mb: -2 }}>
            <Grid size={{ xs: 12 }}>
              <CollapsibleTextField
                value={comment}
                onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                onTextChanged={setComment}
                expanded={commentExpanded}
                disabled={loadError}
                label={editingId !== null ? t('households.form.update_comment') : t('households.form.create_comment')}
                rows={4}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mt: 4 }}>
            <Grid>
              <Button type="submit" variant="contained" disabled={loadError}>
                {editingId ? t('households.form.update') : t('households.form.create')}
              </Button>
            </Grid>
            <Grid>
              <Button variant="outlined" color="secondary" onClick={handleClear} disabled={loadError}>
                {t('households.form.clear')}
              </Button>
            </Grid>
          </Grid>
        </form>
      </OpaqueBox>

      <Box sx={{ mt: 2 }}>
        <EnhancedTable
          header={t('households.table.header.title')}
          columns={columns}
          rows={toHouseholdList()}
          shouldFilterActive={true}
          activeColumnNane={'inactive'}
          activeColumnIsNegated={true}
          initialOrderBy={'name'}
          initialOrder={Order.DESCENDING}
          isDisabled={loadError}
          idDisabledRow={idDisabledRow}
          // canLoadAll={initiallyLimited.current}
          canLoadAll={initiallyLimited}
          onLoadAll={handleLoadAll}
          loadingButtonEnabled={selectedItems.length > 0}
          canEdit={() => true}
          onEdit={handleEdit}
          canDelete={(_) => true}
          onDelete={openDeleteDialog}
          canShowDoc={() => false}
          onShowDoc={() => {}}
          onActivateToggle={handleListActiveToggle}
          onSelected={() => {}}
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

export default Households;
