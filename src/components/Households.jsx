import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
    Paper,
    Switch,
    TextField,
    Typography,
} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {useLocation} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";
import TagControl from "./TagControl";
import {getHouseholds, upsertHousehold} from "../api/household";
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {
    handleAddToArray,
    handleRemoveFromArray,
    handleReplaceArray,
    handleReplaceArrayItem,
    handleUpdate,
    handleUpdateArray2,
    upsertArray
} from "../utils/stateUtils";
import {focusItem} from "../utils/domUtil";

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

const initialPerson = {
    id: null, // Always null when registering new person
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
};

const initialHousehold = {
    id: null, // Always null when registering new household
    name: '',
    address: '',
    address2: '',
    zipCode: '',
    city: '',
    country: '',
    persons: [],
    tags: [],
    inactive: false,
};

const requiredFields = {
    household: ['address', 'zipCode', 'city'],
    person: ['firstName', 'lastName'],
};

const xx = async (formData, editingId, setSubmitError, t, selectedItems, setHouseholds, households, setEditingId, setFormData, setShouldFocusName, setValidationErrors, submitError) => {
    try {
        const response = await upsertHousehold(formData, editingId);
        if (!response.ok) {
            // TODO: Show dialog er error above button
            setSubmitError(editingId ? t('households.error.update', 'Failed to update household. Server unavailable.') : t('households.error.register', 'Failed to register household. Server unavailable.'));
            return;
        }

        if (selectedItems.length > 0 && !editingId) {
            // A new household was saved and the households to show were restricted initially, so add to the restricted list
            selectedItems.push(response.item.id)
        }

        if (editingId) {
            // Handle updated household
            setHouseholds(households.map(household => household.id === editingId ? response.item : household));
            setEditingId(null);
            setFormData(initialHousehold);
            setShouldFocusName(true);
        } else {
            // Handle new househoold
            setHouseholds([...households, response.item]);
            setFormData(initialHousehold);
            setShouldFocusName(true);
        }
        setValidationErrors({});
    } catch (err) {
        if (!submitError) setSubmitError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
    }
}

function Households() {
    const {t} = useTranslation();
    const [households, setHouseholds] = useState([]);
    const [formData, setFormData] = useState(initialHousehold);
    const [validationErrors, setValidationErrors] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [householdsLoadError, setHouseholdsLoadError] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [selectedItems, setSelectedItems] = useState([]);

    const nameInputRef = useRef(null)
    const [shouldFocusName, setShouldFocusName] = useState(true);
    const personFirstNameInputRef = useRef([])
    const [shouldFocusPersonFirstName, setShouldFocusPersonFirstName] = useState(false);

    const location = useLocation();
    const householdsIds = location.state?.ids || [];
    if (householdsIds.length > 0) {
        if (!selectedItems || selectedItems.length === 0) {
            setSelectedItems(householdsIds)
        }
    }

    useEffect(() => {
        getHouseholds(false, selectedItems).then(result => {
            result.ok ? setHouseholds(result.list) : setHouseholdsLoadError(true);
        })
    }, []);

    useEffect(() => {
        if (shouldFocusName) {
            focusItem(nameInputRef);
            setShouldFocusName(false);
        } else if (shouldFocusPersonFirstName) {
            focusItem(personFirstNameInputRef);
            setShouldFocusPersonFirstName(false)
        }
    }, [shouldFocusName, shouldFocusPersonFirstName]);

    const toHouseholdList = () => {
        return households ? households.map(household => {
            return {
                id: household.id,
                name: household.name,
                address: household.address,
                zipCode: household.zipCode,
                city: household.city,
                country: household.country,
                inactive: household.inactive,
                persons: household.persons.map(person => `${person.firstName} ${person.lastName}`),
                tags: household.tags.map(tag => tag.name),
                actions: {
                    edit: true,
                    delete: true,
                    doc: false
                }
            };
        }) : [];
    }

    const handleHouseholdChange = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.value)
    };

    const updatePerson = (idx, e) => {
        handleUpdateArray2(setFormData, 'persons', idx, e.target.name, e.target.value);
    };

    const addPerson = () => {
        handleAddToArray(setFormData, 'persons', initialPerson)
        setShouldFocusPersonFirstName(true);
    };

    const removePerson = (idx) => {
        handleRemoveFromArray(setFormData, 'persons', idx);
    };

    const handleTagsChanged = (event) => {
        handleReplaceArray(setFormData, 'tags', event.target.value);
    };

    const validate = () => {
        let newErrors = {};
        requiredFields.household.forEach(field => {
            if (!formData[field]) newErrors[field] = t('households.form.required', 'Required');
        });
        formData.persons.forEach((person, idx) => {
            requiredFields.person.forEach(field => {
                if (!person[field]) {
                    newErrors[`person-${idx}-${field}`] = t('households.form.required', 'Required');
                }
            });
        });
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (household, id, cleanup) => {
        try {
            const response = await upsertHousehold(household, id);
            if (!response.ok) {
                // TODO: Show dialog er error above button
                setSubmitError(id ? t('households.error.update', 'Failed to update household. Server unavailable.') : t('households.error.register', 'Failed to register household. Server unavailable.'));
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new household was saved and the households to show were restricted initially, so add to the restricted list
                selectedItems.push(response.item.id)
            }

            if (id) {
                // Handle updated household
                // setHouseholds(households.map(household => household.id === editingId ? response.item : household));
                setEditingId(null);
            } else {
                // Handle new househoold
                // setHouseholds([...households, response.item]);
            }
            upsertArray(setHouseholds, response.item);
            if (cleanup) {
                setFormData(initialHousehold);
                setShouldFocusName(true);
                setValidationErrors({});
            }
        } catch (err) {
            if (!submitError) setSubmitError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        if (!validate()) return;
        await upsert(formData, editingId, true);
    };

    const handleEdit = (id) => {
        const household = households.find(i => i.id === id);
        setFormData(household);
        setEditingId(household.id);
        setShouldFocusName(true);
    };

    const handleActivateToggle = (id) => {
        const household = households.find(i => i.id === id);
        const updated = {...household, inactive: !household.inactive};
        upsert(updated, id, false);
        console.log('handleActivateToggle');
    }

    const handleDelete = async (id) => {
        setDeleteDialog({open: true, id});
    };

    const confirmDelete = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/households/${deleteDialog.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Origin': window.location.origin,
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                }
                // No body for DELETE
            });

            if (!response.ok && response.status !== 201) {
                throw new Error(`Failed to delete household: ${response.status}`);
            }

            setHouseholds(households.filter(hh => hh.id !== deleteDialog.id));
            setDeleteDialog({open: false, id: null});
            if (editingId === deleteDialog.id) {
                setEditingId(null);
                setFormData(initialHousehold);
                setShouldFocusName(true);
            }
        } catch (err) {
            // Optionally handle error
        }
    };

    const cancelDelete = () => {
        setDeleteDialog({open: false, id: null});
    };

    const handleClear = () => {
        setFormData(initialHousehold);
        setEditingId(null);
        setShouldFocusName(true);
    };

    const handleClearLastPerson = () => {
        handleReplaceArrayItem(setFormData, 'persons', formData.persons.length - 1, initialPerson)
    };

    return (
        <Container maxWidth="lg">
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4"
                                gutterBottom>{t('households.title', 'Register Households')}</Typography>
                    {householdsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mb: 2}}>
                <Paper sx={{
                    p: 4, mx: 'auto', mt: 2,
                    opacity: householdsLoadError ? 0.5 : 1,
                    pointerEvents: householdsLoadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" gutterBottom
                                sx={{mb: 2}}>{editingId ? t('households.edit', 'Edit Household') : t('households.register_household', 'Register New Household')}</Typography>
                    {submitError && (
                        <Typography color="error" sx={{mb: 2}}>
                            {submitError}
                        </Typography>
                    )}
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField label={t('households.form.name', 'Name')} name="name" value={formData.name}
                                           onChange={handleHouseholdChange} fullWidth margin="normal"
                                           disabled={householdsLoadError} inputRef={nameInputRef}/>
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={<span>{t('households.form.address', 'Address')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    name="address"
                                    value={formData.address}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.address}
                                    helperText={!!validationErrors.address ? t('households.form.required', 'Required') : ''}
                                    disabled={householdsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={<span>{t('households.form.address2', 'Address 2')}</span>}
                                    name="address2"
                                    value={formData.address2}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    disabled={householdsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 4, sm: 2}}>
                                <TextField
                                    label={<span>{t('households.form.zip_code')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    name="zipCode"
                                    value={formData.zipCode}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.zipCode}
                                    helperText={!!validationErrors.zipCode ? t('households.form.required', 'Required') : ''}
                                    disabled={householdsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={<span>{t('households.form.city', 'City')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    name="city"
                                    value={formData.city}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.city}
                                    helperText={!!validationErrors.city ? t('households.form.required', 'Required') : ''}
                                    disabled={householdsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField label={t('households.form.country', 'Country')}
                                           name="country"
                                           fullWidth
                                           value={formData.country} onChange={handleHouseholdChange}
                                           margin="normal"
                                           disabled={householdsLoadError}/>
                            </Grid>

                            <TagControl disabled={householdsLoadError} label={t('households.form.tags', 'Tags')}
                                        selectedTags={formData.tags} onChange={handleTagsChanged}/>

                            <Grid size={{xs: 4, sm: 2}} sx={{display: 'flex', alignItems: 'center'}}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={!!formData.inactive}
                                            onChange={e => setFormData(prev => ({...prev, inactive: e.target.checked}))}
                                            color="primary"
                                            disabled={householdsLoadError}
                                        />
                                    }
                                    label={t('households.form.inactive', 'Inactive')}
                                />
                            </Grid>
                        </Grid>

                        <Divider sx={{my: 3}}/>
                        {/* Add extra space above the list of households */}
                        <Box sx={{mt: 4}}/>
                        <Typography variant="h6"
                                    sx={{mb: 2}}>{t('households.form.persons.header')}</Typography>
                        {formData.persons.length === 0 ? null : (
                            formData.persons.map((person, idx) => (
                                <Box key={person.id || idx} sx={{display: 'flex', gap: 2, mb: 2, alignItems: 'center'}}>
                                    <TextField
                                        label={<span>{t('households.persons.first_name', 'First Name')}<span
                                            style={{color: '#d32f2f'}}> *</span></span>}
                                        name="firstName"
                                        value={person.firstName}
                                        onChange={e => updatePerson(idx, e)}
                                        error={!!validationErrors[`person-${idx}-firstName`]}
                                        helperText={!!validationErrors[`person-${idx}-firstName`] ? t('households.form.required', 'Required') : ''}
                                        sx={{flex: 1}}
                                        disabled={householdsLoadError}
                                        inputRef={el => personFirstNameInputRef.current[idx] = el}
                                    />
                                    <TextField
                                        label={<span>{t('households.persons.last_name', 'Last Name')}<span
                                            style={{color: '#d32f2f'}}> *</span></span>}
                                        name="lastName"
                                        value={person.lastName}
                                        onChange={e => updatePerson(idx, e)}
                                        error={!!validationErrors[`person-${idx}-lastName`]}
                                        helperText={!!validationErrors[`person-${idx}-lastName`] ? t('households.form.required', 'Required') : ''}
                                        sx={{flex: 1}}
                                        disabled={householdsLoadError}
                                    />
                                    <TextField label={t('households.persons.email', 'Email')} name="email"
                                               value={person.email} onChange={e => updatePerson(idx, e)}
                                               sx={{flex: 1}} disabled={householdsLoadError}/>
                                    <TextField label={t('households.persons.phone', 'Phone')} name="phone"
                                               value={person.phone} onChange={e => updatePerson(idx, e)}
                                               sx={{flex: 1}} disabled={householdsLoadError}/>
                                    <IconButton onClick={() => removePerson(idx)} color="error" sx={{ml: 1}}
                                                disabled={householdsLoadError}>
                                        <DeleteIcon/>
                                    </IconButton>
                                </Box>
                            ))
                        )}
                        <Button
                            variant="outlined"
                            startIcon={<AddIcon/>}
                            color="primary"
                            onClick={addPerson}
                            sx={{mb: 2}}
                            disabled={householdsLoadError}
                        >
                            {t('households.form.persons.add', 'ADD PERSON')}
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            sx={{ml: 2, mb: 2}}
                            onClick={handleClearLastPerson}
                            disabled={formData.persons.length === 0 || householdsLoadError}
                        >
                            {t('households.form.persons.clear')}
                        </Button>
                        <Box sx={{mt: 4}}>
                            <Button type="submit" variant="contained" disabled={householdsLoadError}>
                                {editingId ? t('households.form.update', 'Update Household') : t('households.form.register', 'Register Household')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{ml: 2}}
                                onClick={handleClear}
                                disabled={householdsLoadError}
                            >
                                {t('buttons.clear')}
                            </Button>
                            {editingId && (
                                <Button sx={{ml: 2}} onClick={() => {
                                    setEditingId(null);
                                    setFormData(initialHousehold);
                                }} disabled={householdsLoadError}>{t('households.form.cancel', 'Cancel')}</Button>
                            )}
                        </Box>
                    </form>
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mt: 2}}>
                <EnhancedTable header={t('invoices.table.header.title')} columns={columns}
                               rows={toHouseholdList()}
                               initialOrderBy={'name'} initialOrder={Order.DESCENDING}
                               canEdit={(_) => {
                                   return true;
                               }}
                               onEdit={handleEdit}
                               canDelete={(invoiceId) => {
                                   // return getInvoice(invoiceId).status === INVOICE_STATUS_CREATED;
                                   return true;
                               }}
                               onDelete={invoiceId => {
                               }}
                               canShowDoc={(invoiceId) => {
                                   // return !!getInvoice(invoiceId).invoice_file_path;
                                   return false;
                               }}
                               onShowDoc={(invoiceId) => {
                                   // fetchPdfDocument(getInvoice(invoiceId).id, () => {
                                   //     setErrorDialog({open: true, messageKey: 'invoices.error.document'})
                                   // }).then(url => setPdfDocumentUrl(url))
                               }}
                               onActivateToggle={handleActivateToggle}
                />
            </Box>

            <Dialog open={deleteDialog.open} onClose={cancelDelete}>
                <DialogTitle>{t('households.delete.title', 'Delete Household')}</DialogTitle>
                <DialogContent>{t('households.delete.confirm', 'Are you sure you want to delete this household?')}</DialogContent>
                <DialogActions>
                    <Button onClick={cancelDelete}
                            disabled={householdsLoadError}>{t('buttons.cancel', 'Cancel')}</Button>
                    <Button onClick={confirmDelete} color="error"
                            disabled={householdsLoadError}>{t('buttons.delete')}</Button>
                </DialogActions>
            </Dialog>
            {/*</Paper>*/}
        </Container>
    );
}

export default Households;
