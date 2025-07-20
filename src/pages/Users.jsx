import React, {useEffect, useRef, useState} from 'react';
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
    Switch,
    TextField,
    Typography
} from '@mui/material';
import {useTranslation} from 'react-i18next';
import RequiredLabel from "../components/RequiredLabel";
import {handleAddToStateArray, handleUpdate, upsertArray} from "../utils/stateUtils";
import ErrorDialog from "../components/ErrorDialog";
import DeleteDialog from "../components/DeleteDialog";
import {deleteUser, getUsers, upsertUser} from "../api/user";
import EnhancedTable, {Align, CellType, Order} from "../components/EnhancedTable";
import ErrorCode from "../model/ErrorCodes";

const columns = [
    // {
    //     id: 'checkbox',
    //     type: CellType.CHECKBOX,
    //     disablePadding: false,
    //     label: '',
    //     align: Align.NONE,
    //     filterable: false,
    // },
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
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'users.table.login_provider',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'firstName',
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'users.table.first_name',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'lastName',
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'users.table.last_name',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'emailAddress',
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'users.table.email',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'scopes',
        type: CellType.SWITCH,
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
        tooltips: {on: 'users.table.active_tooltip', off: 'users.table.inactive_tooltip'},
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


const initialFormState = {
    principalId: '',
    loginProvider: 'GOOGLE',
    firstName: '',
    lastName: '',
    emailAddress: '',
    scopes: [],
};

const initialDeleteDialog = {open: false, id: null, name: null}

const NO_OF_ROWS_PER_PAGE = 'users.noOfRowsPerPage';

function Users() {
    const {t} = useTranslation();
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState(initialFormState);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [errorDialog, setErrorDialog] = useState({open: false, id: null});
    const [usersLoadError, setUsersLoadError] = useState(false);
    const [disabledRow, setDisabledRow] = useState(null);
    const [selectedItems, setSelectedItems] = useState([]);
    const [shouldFocusUserId, setShouldFocusUserId] = useState(true);
    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;
    const userIdInputRef = useRef(null);

    useEffect(() => {
        getUsers(false).then(result => {
            result.ok ? setUsers(result.list || []) : setUsersLoadError(true);
        })
    }, []);

    const focusUserId = () => {
        userIdInputRef.current.focus();
    }

    useEffect(() => {
        if (shouldFocusUserId && userIdInputRef.current) {
            focusUserId();
            setShouldFocusUserId(false);
        }
    }, [shouldFocusUserId]);


    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleScopesChange = (event) => {
        const {value} = event.target;
        setFormData(prev => ({...prev, scopes: typeof value === 'string' ? value.split(',') : value}));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.principalId) newErrors.principalId = 'Required';
        if (!formData.loginProvider) newErrors.loginProvider = 'Required';
        if (!formData.firstName) newErrors.firstName = 'Required';
        if (!formData.lastName) newErrors.lastName = 'Required';
        if (!formData.emailAddress) newErrors.emailAddress = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (user, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertUser(user, id);
            if (!response.ok) {
                setErrorDialog({open: true, messageKey: id ? 'users.error.update' : 'users.error.register'})
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new product was saved and the products to show were restricted initially, so add to the restricted list
                handleAddToStateArray(setSelectedItems, response.item.id);
            }

            if (id) {
                setEditingId(null);
            }

            upsertArray(setUsers(), response.item);
            if (cleanup) {
                setFormData(initialFormState);
                setShouldFocusUserId(true);
                setErrors({});
            }
        } catch (err) {
            setErrorDialog({open: true, messageKey: id ? 'users.error.update' : 'users.error.register'})
        } finally {
            setDisabledRow(null);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        closeErrorDialog();
        if (!validate()) return;
        await upsert(formData, editingId, true);
    };

    const handleEdit = (user) => {
        setFormData({...user});
        setEditingId(user.principalId);
        // setDialogOpen(true);
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: null});
    };

    const openDeleteDialog = (id, name) => {
        setDeleteDialog({open: true, id, name});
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
            if (response.errorCodes?.includes(ErrorCode.FOREIGN_KEY_VIOLATION)) {
                setErrorDialog({open: true, messageKey: 'users.delete.failed_foreign_key'});
            } else {
                setErrorDialog({open: true, messageKey: 'users.delete.failed'});
            }
        }
        setDeleteDialog(initialDeleteDialog);
    };
    const handleInactiveToggle = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.checked)
    }

    const handleListActiveToggle = (id) => {
        const user = users.find(i => i.id === id);
        const updated = {...user, inactive: !user.inactive};
        // Cleanup if we updated the one we are editing
        upsert(updated, id, editingId === id);
    }

    const toUserList = () => {
        return users ? users.map(user => {
            return {
                id: user.id,
                principalId: user.principalId,
                loginProvider: user.loginProvider,
                firstName: user.firstName,
                lastName: user.lastName,
                emailAddress: user.emailAddress,
                scopes: user.scopes,
                actions: {
                    edit: true,
                    delete: true,
                    doc: false
                }
            };
        }) : [];
    }

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    const handleClear = () => {
        setFormData(initialFormState);
        setEditingId(null);
        setErrors({});
        setErrorDialog({});
        setShouldFocusUserId(true);
    };

    return (
        <Container maxWidth="lg" sx={{mt: 2}}>
            <Paper sx={{p: 2, mb: 2}}>
                <Typography variant="h4" gutterBottom>{t('users.title')}</Typography>
                {usersLoadError && (
                    <Typography color="error" sx={{mb: 0}}>
                        {t('common.server_unavailable')}
                    </Typography>
                )}
            </Paper>

            <Grid sx={{mx: 'auto', mb: 2}}>
                <Paper sx={{
                    p: 2,
                    mb: 2,
                    opacity: usersLoadError ? 0.5 : 1,
                    pointerEvents: usersLoadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" gutterBottom
                                sx={{mb: 2}}>{editingId ? t('users.edit_user') : t('users.register_user')}</Typography>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid container size={{xs: 12, sm: 12}}>
                                <Grid size={{xs: 10, sm: 5}}>
                                    <TextField
                                        name="principalId"
                                        label={t('users.form.principal_id')}
                                        value={formData.principalId}
                                        onChange={handleInputChange}
                                        fullWidth
                                        margin="normal"
                                        disabled={editingId !== null || usersLoadError}
                                        inputRef={node => userIdInputRef.current = node}
                                    />
                                </Grid>
                                <Grid size={{xs: 4, sm: 2}}>
                                    <FormControl fullWidth margin="normal" disabled={usersLoadError}>
                                        <InputLabel>{t('users.form.login_provider')}</InputLabel>
                                        <Select
                                            name="loginProvider"
                                            value={formData.loginProvider}
                                            onChange={handleInputChange}
                                            label={t('users.form.login_provider')}
                                        >
                                            <MenuItem value="GOOGLE">Google</MenuItem>
                                            <MenuItem value="LOCAL">Local</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                            <Grid size={{xs: 10, sm: 5}}>
                                <TextField
                                    name="firstName"
                                    label={RequiredLabel({label: t('users.form.first_name')})}
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!errors.firstName}
                                    helperText={!!errors.firstName ? t('common.required') : ''}
                                    disabled={usersLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 10, sm: 5}}>
                                <TextField
                                    name="lastName"
                                    label={RequiredLabel({label: t('users.form.last_name')})}
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!errors.lastName}
                                    helperText={!!errors.lastName ? t('common.required') : ''}
                                    disabled={usersLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 10, sm: 5}}>

                                <TextField
                                    name="emailAddress"
                                    label={RequiredLabel({label: t('users.form.email')})}
                                    value={formData.emailAddress}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!errors.emailAddress}
                                    helperText={!!errors.emailAddress ? t('common.required') : ''}
                                    disabled={usersLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 10, sm: 5}}>
                                <FormControl fullWidth margin="normal" disabled={usersLoadError}>
                                    <InputLabel>{t('users.form.scopes')}</InputLabel>
                                    <Select
                                        multiple
                                        name="scopes"
                                        value={formData.scopes}
                                        onChange={handleScopesChange}
                                        input={<OutlinedInput label={t('users.form.scopes')}/>}
                                        renderValue={(selected) => (
                                            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
                                                {selected.map((value) => (
                                                    <Chip key={value} label={value}/>
                                                ))}
                                            </Box>
                                        )}
                                    >
                                        <MenuItem value="ADMIN">Admin</MenuItem>
                                        <MenuItem value="USER">User</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid container size={{xs: 12, sm: 12}}>
                                <Grid>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                name={'inactive'}
                                                checked={!!formData.inactive}
                                                onChange={handleInactiveToggle}
                                                color="primary"
                                                disabled={usersLoadError}
                                            />
                                        }
                                        label={t('products.form.inactive')}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>
                        <Box sx={{mt: 2}}>
                            <Button type="submit" variant="contained" sx={{mr: 2}} disabled={usersLoadError}>
                                {editingId !== null ? t('users.form.update') : t('users.form.add')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{mr: 2}}
                                onClick={handleClear}
                                disabled={usersLoadError}
                            >
                                {t('buttons.clear')}
                            </Button>
                        </Box>
                    </form>
                </Paper>
            </Grid>
            <Grid sx={{mx: 'auto', mt: 2}}>
                <EnhancedTable header={t('users.table.header.title')}
                               columns={columns}
                               rows={toUserList()}
                               shouldFilterActive={true}
                               activeColumnNane={'inactive'}
                               initialOrderBy={'name'}
                               initialOrder={Order.ASCENDING}
                               isDisabled={usersLoadError}
                               disabledRow={disabledRow}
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
                               onShowDoc={() => {
                               }}
                               onActivateToggle={handleListActiveToggle}
                               onSelected={() => {
                               }}
                               defaultRowPerPage={noOfRosPerPage}
                               onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                />
            </Grid>
            <ErrorDialog errorKey={errorDialog.messageKey}
                         openDialog={errorDialog.open}
                         onClose={closeErrorDialog}/>

            <DeleteDialog what={deleteDialog.name}
                          openDialog={deleteDialog.open}
                          onClose={closeDeleteDialog}
                          onDelete={handleDelete}/>
        </Container>
    );
}

export default Users;
