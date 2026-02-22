import React, { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  SelectChangeEvent,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import RequiredLabel from '../components/RequiredLabel.tsx';
import { handleAddToStateArray, handleUpdate, upsertArray } from '../utils/stateUtils.ts';
import ErrorDialog from '../components/ErrorDialog.tsx';
import DeleteDialog from '../components/DeleteDialog.tsx';
import { deleteUser, getUsers, upsertUser } from '../api/user/user.ts';
import EnhancedTable, { CellType, Order, Row } from '../components/enhancedtable';
import ErrorCode from '../model/ErrorCodes.ts';
import Selector from '../components/Selector.tsx';
import LoginProvider, { getLoginProviders } from '../model/LoginProvider.ts';
import { isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import User from '../model/User.ts';
import DeleteDialogDef from '../model/DeleteDialogDef.ts';
import DialogDef from '../model/DialogDef.ts';
import { apiHasError, ApiResult } from '../api/api.ts';
import Identifiable from '../model/Identifiable.ts';
import ErrorText from '../components/ErrorText.tsx';
import { parseInteger } from '../utils/numberUtils.ts';
import { getRequired } from '../utils/propertyUtil.ts';

const columns = [
  {
    id: 'principalId',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.principal_id',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'loginProvider',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.login_provider',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'firstName',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.first_name',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'lastName',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.last_name',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'emailAddress',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.email',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'scopes',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'users.table.scopes',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'active',
    type: CellType.SWITCH,
    disablePadding: false,
    label: 'users.table.active',
    align: Align.LEFT,
    filterable: true,
    tooltips: { on: 'users.table.active_tooltip', off: 'users.table.inactive_tooltip' },
  },
  {
    id: 'actions',
    type: CellType.ACTIONS,
    disablePadding: false,
    label: 'users.table.actions',
    align: Align.LEFT,
    filterable: false,
  },
];

interface UserRow extends Identifiable {
  id: string;
  principalId: string;
  loginProvider: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  scopes: string[];
  inactive: boolean;
}

// interface FormUser {
//   principalId: string;
//   loginProvider: LoginProvider;
//   firstName: string;
//   lastName: string;
//   emailAddress: string;
//   scopes: string[];
//   inactive: boolean;
// }

const initialFormState: User = {
  id: '',
  principalId: '',
  loginProvider: LoginProvider.GOOGLE,
  firstName: '',
  lastName: '',
  emailAddress: '',
  scopes: [],
  inactive: false,
};

interface ErrorDef {
  principalId?: boolean;
  loginProvider?: boolean;
  firstName?: boolean;
  lastName?: boolean;
  emailAddress?: boolean;
}

const initialDeleteDialog = { open: false, id: null, name: null };
const initialErrorDialog = { open: false, messageKey: null };

const NO_OF_ROWS_PER_PAGE = 'users.noOfRowsPerPage';

function Users() {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [formData, setFormData] = useState<User>(initialFormState);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<ErrorDef>({});
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogDef>({ open: false, id: '' });
  const [errorDialog, setErrorDialog] = useState<DialogDef>(initialErrorDialog);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);
  const [idSelectedItems, setIdSelectedItems] = useState<string[]>([]);
  const [shouldFocusUserId, setShouldFocusUserId] = useState(true);
  const noOfRosPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);
  const userIdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getUsers(false).then((result: ApiResult<User>) => {
      if (result.ok) {
        setUsers(result.list || []);
      } else {
        setLoadError(true);
      }
    });
  }, []);

  const focusUserId = () => {
    if (userIdInputRef.current) {
      userIdInputRef.current.focus();
    }
  };

  useEffect(() => {
    if (shouldFocusUserId && userIdInputRef.current) {
      focusUserId();
      setShouldFocusUserId(false);
    }
  }, [shouldFocusUserId]);

  const handleSelectorChange = (name: string, value: LoginProvider) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (event: SelectChangeEvent<string[]>) => {
    const values: string[] = Array.isArray(event.target.value) ? event.target.value : [event.target.value];

    handleUpdate(setFormData, event.target.name as keyof User, values);
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    if (!formData.principalId) newErrors.principalId = true;
    if (!formData.loginProvider) newErrors.loginProvider = true;
    if (!formData.firstName) newErrors.firstName = true;
    if (!formData.lastName) newErrors.lastName = true;
    if (!formData.emailAddress) newErrors.emailAddress = true;
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const upsert = async (user: User, id: string | null, cleanup: boolean) => {
    setIdDisabledRow(id);
    try {
      const response = await upsertUser(user, id);
      if (!response.ok) {
        setErrorDialog({ open: true, messageKey: id ? 'users.error.update' : 'users.error.register' });
        return;
      }

      if (idSelectedItems.length > 0 && !id) {
        // A new product was saved and the products to show were restricted initially, so add to the restricted list
        handleAddToStateArray(setIdSelectedItems, response.item.id);
      }

      if (id) {
        setEditingId(null);
      }

      upsertArray(setUsers, response.item);
      if (cleanup) {
        setFormData(initialFormState);
        setShouldFocusUserId(true);
        setErrors({});
      }
    } catch (_err) {
      setErrorDialog({ open: true, messageKey: id ? 'users.error.update' : 'users.error.register' });
    } finally {
      setIdDisabledRow(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    closeErrorDialog();
    if (!validate()) return;
    await upsert(formData, editingId, true);
  };

  const handleEdit = (id: string) => {
    const user = getRequired(
      'user',
      users.find((u) => u.id === id),
    );
    setFormData({ ...user });
    setEditingId(user.id);
  };

  const closeErrorDialog = () => {
    setErrorDialog(initialErrorDialog);
  };

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog(initialDeleteDialog);
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;
    const response = await deleteUser(deleteDialog.id);
    if (response.ok) {
      setUsers(users.filter((user) => user.id !== deleteDialog.id));
      setFormData(initialFormState);
      setEditingId(null);
      setShouldFocusUserId(true);
    } else {
      if (apiHasError(response, ErrorCode.FOREIGN_KEY_VIOLATION)) {
        setErrorDialog({ open: true, messageKey: 'users.delete.failed_foreign_key' });
      } else {
        setErrorDialog({ open: true, messageKey: 'users.delete.failed' });
      }
    }
    setDeleteDialog(initialDeleteDialog);
  };

  const handleInactiveToggle = (e: ChangeEvent<HTMLInputElement>) => {
    handleUpdate(setFormData, e.target.name as keyof User, e.target.checked);
  };

  const handleListActiveToggle = (id: string) => {
    const user = getRequired(
      'user',
      users.find((i) => i.id === id),
    );
    const updated = { ...user, inactive: !user.inactive };
    // Cleanup if we updated the one we are editing
    upsert(updated, id, editingId === id).then();
  };

  const toUserList = (): Row<UserRow>[] => {
    return users
      ? users.map((user) => {
          return {
            id: user.id,
            principalId: user.principalId,
            loginProvider: t(user.loginProvider.labelKey),
            firstName: user.firstName,
            lastName: user.lastName,
            emailAddress: user.emailAddress,
            scopes: user.scopes,
            inactive: user.inactive,
            name: `${user.firstName} ${user.lastName}`,
            actions: {
              edit: true,
              delete: true,
              doc: false,
            },
          };
        })
      : [];
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  const handleClear = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setErrors({});
    setErrorDialog(initialErrorDialog);
    setShouldFocusUserId(true);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 2 }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h4" gutterBottom>
          {t('users.title')}
        </Typography>
        {loadError && <ErrorText text={t('common.error.server_unavailable')} />}
      </Paper>

      <Grid sx={{ mx: 'auto', mb: 2 }}>
        <Paper
          sx={{
            p: 2,
            mb: 2,
            opacity: loadError ? 0.5 : 1,
            pointerEvents: loadError ? 'none' : 'auto',
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
            {editingId ? t('users.edit_user') : t('users.register_user')}
          </Typography>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid container size={{ xs: 12, sm: 12 }}>
                <Grid size={{ xs: 10, sm: 5 }}>
                  <TextField
                    name="principalId"
                    label={t('users.form.principal_id')}
                    value={formData.principalId}
                    onChange={handleInputChange}
                    fullWidth
                    disabled={editingId !== null || loadError}
                    inputRef={(node) => (userIdInputRef.current = node)}
                  />
                </Grid>
                <Grid size={{ xs: 5, sm: 3 }}>
                  <Selector<LoginProvider>
                    name="loginProvider"
                    current={formData.loginProvider}
                    labelKey={'users.form.login_provider'}
                    required
                    disabled={loadError}
                    selectables={getLoginProviders()}
                    onChange={handleSelectorChange}
                  />
                </Grid>
              </Grid>
              <Grid size={{ xs: 10, sm: 5 }}>
                <TextField
                  name="firstName"
                  label={RequiredLabel({ label: t('users.form.first_name') })}
                  value={formData.firstName}
                  onChange={handleInputChange}
                  fullWidth
                  error={!!errors.firstName}
                  helperText={errors.firstName ? t('common.required') : ''}
                  disabled={loadError}
                />
              </Grid>
              <Grid size={{ xs: 10, sm: 5 }}>
                <TextField
                  name="lastName"
                  label={RequiredLabel({ label: t('users.form.last_name') })}
                  value={formData.lastName}
                  onChange={handleInputChange}
                  fullWidth
                  error={!!errors.lastName}
                  helperText={errors.lastName ? t('common.required') : ''}
                  disabled={loadError}
                />
              </Grid>
              <Grid size={{ xs: 10, sm: 5 }}>
                <TextField
                  name="emailAddress"
                  label={RequiredLabel({ label: t('users.form.email') })}
                  value={formData.emailAddress}
                  onChange={handleInputChange}
                  fullWidth
                  error={!!errors.emailAddress}
                  helperText={errors.emailAddress ? t('common.required') : ''}
                  disabled={loadError}
                />
              </Grid>
              <Grid size={{ xs: 10, sm: 5 }}>
                <FormControl fullWidth disabled={loadError}>
                  <InputLabel>{t('users.form.scopes')}</InputLabel>
                  <Select<string[]>
                    multiple
                    name="scopes"
                    value={formData.scopes}
                    onChange={handleSelectChange}
                    input={<OutlinedInput label={t('users.form.scopes')} />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} />
                        ))}
                      </Box>
                    )}
                  >
                    <MenuItem value="ADMIN">Admin</MenuItem>
                    <MenuItem value="USER">User</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid container size={{ xs: 12, sm: 12 }}>
                <Grid>
                  <FormControlLabel
                    control={
                      <Switch
                        name={'inactive'}
                        checked={formData.inactive}
                        onChange={handleInactiveToggle}
                        color="primary"
                        disabled={loadError}
                      />
                    }
                    label={t('users.form.inactive')}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Box sx={{ mt: 2 }}>
              <Button type="submit" variant="contained" sx={{ mr: 2 }} disabled={loadError}>
                {editingId !== null ? t('users.form.update') : t('users.form.add')}
              </Button>
              <Button variant="outlined" color="secondary" sx={{ mr: 2 }} onClick={handleClear} disabled={loadError}>
                {t('buttons.clear')}
              </Button>
            </Box>
          </form>
        </Paper>
      </Grid>
      <Grid sx={{ mx: 'auto', mt: 2 }}>
        <EnhancedTable
          header={t('users.table.header.title')}
          columns={columns}
          rows={toUserList()}
          shouldFilterActive={true}
          activeColumnNane={'inactive'}
          initialOrderBy={'name'}
          initialOrder={Order.ASCENDING}
          isDisabled={loadError}
          idDisabledRow={idDisabledRow}
          isRowSelectable={false}
          canEdit={() => {
            return true;
          }}
          onEdit={handleEdit}
          canDelete={() => {
            return true;
          }}
          onDelete={openDeleteDialog}
          canShowDoc={() => {
            return false;
          }}
          onShowDoc={() => {}}
          onActivateToggle={handleListActiveToggle}
          onSelected={() => {}}
          defaultRowPerPage={noOfRosPerPage}
          onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
        />
      </Grid>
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

export default Users;
