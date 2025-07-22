import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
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
import TagControl from "../components/TagControl";
import {deleteHousehold, getHouseholds, upsertHousehold} from "../api/household";
import EnhancedTable, {Align, CellType, Order} from "../components/EnhancedTable";
import {
    handleAddToArray,
    handleAddToStateArray,
    handleRemoveFromArray,
    handleReplaceArray,
    handleReplaceArrayItem,
    handleUpdate,
    handleUpdateArray,
    upsertArray
} from "../utils/stateUtils";
import {focusItem} from "../utils/domUtil";
import RequiredLabel from "../components/RequiredLabel";
import DeleteDialog from "../components/DeleteDialog";
import ErrorDialog from "../components/ErrorDialog";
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
        tooltips: {on: 'households.table.active_tooltip', off: 'households.table.inactive_tooltip'},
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
const initialTag = {
    id: null,
    name: '',
};

const initialHousehold = {
    id: null, // Always null when registering new household
    name: '',
    address: '',
    address2: '',
    zipCode: '',
    city: '',
    country: '',
    persons: [initialPerson],
    tags: [initialTag],
    inactive: false,
};

const requiredFields = {
    household: ['address', 'zipCode', 'city'],
    person: ['firstName', 'lastName'],
};

const NO_OF_ROWS_PER_PAGE = 'households.noOfRowsPerPage';

function Households() {
    const {t} = useTranslation();
    const [households, setHouseholds] = useState([]);
    const [formData, setFormData] = useState(initialHousehold);
    const [validationErrors, setValidationErrors] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null, name: null});
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: null});
    const [loadError, setLoadError] = useState(false);
    const [selectedItems, setSelectedItems] = useState([]);
    const [disabledRow, setDisabledRow] = useState(null);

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

    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

    useEffect(() => {
        getHouseholds(false, selectedItems).then(result => {
            result.ok ? setHouseholds(result.list) : setLoadError(true);
        })
    }, [selectedItems]);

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

    const handleInactiveToggle = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.checked)
    }

    const updatePerson = (idx, e) => {
        handleUpdateArray(setFormData, 'persons', idx, e.target.name, e.target.value);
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
            if (!formData[field]) newErrors[field] = 'Required';
        });
        formData.persons.forEach((person, idx) => {
            requiredFields.person.forEach(field => {
                if (!person[field]) {
                    newErrors[`person-${idx}-${field}`] = 'Required';
                }
            });
        });
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (household, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertHousehold(household, id);
            if (!response.ok) {
                setErrorDialog({open: true, messageKey: id ? 'households.error.update' : 'households.error.register'})
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new household was saved and the households to show were restricted initially, so add to the restricted list
                handleAddToStateArray(setSelectedItems, response.item.id);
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
            setErrorDialog({open: true, messageKey: id ? 'households.error.update' : 'households.error.register'})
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

    const handleEdit = (id) => {
        const household = households.find(i => i.id === id);
        setFormData(household);
        setEditingId(id);
        setShouldFocusName(true);
    };

    const handleListActiveToggle = (id) => {
        const household = households.find(i => i.id === id);
        const updated = {...household, inactive: !household.inactive};
        // Cleanup if we updated the one we are editing
        upsert(updated, id, editingId === id);
    }

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        const response = await deleteHousehold(deleteDialog.id);
        if (response.ok) {
            setHouseholds(households.filter((household) => household.id !== deleteDialog.id));
            setFormData(initialHousehold);
            setEditingId(null);
            setShouldFocusName(true);
        } else {
            if (response.errorCodes?.includes(ErrorCode.FOREIGN_KEY_VIOLATION)) {
                setErrorDialog({open: true, messageKey: 'households.delete.failed_foreign_key'});
            } else {
                setErrorDialog({open: true, messageKey: 'households.delete.failed'});
            }
        }
        closeDeleteDialog();
    };

    const openDeleteDialog = (id, name) => {
        setDeleteDialog({open: true, id, name});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog({open: false, id: null, name: null});
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, message: null});
    };

    const handleClear = () => {
        setFormData(initialHousehold);
        setEditingId(null);
        setValidationErrors({});
        setShouldFocusName(true);
    };

    const handleClearLastPerson = () => {
        handleReplaceArrayItem(setFormData, 'persons', formData.persons.length - 1, initialPerson)
    };

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4"
                                gutterBottom>{t('households.title')}</Typography>
                    {loadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.error.server_unavailable')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mb: 2}}>
                <Paper sx={{
                    p: 4, mx: 'auto', mt: 2,
                    opacity: loadError ? 0.5 : 1,
                    pointerEvents: loadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" gutterBottom
                                sx={{mb: 2}}>{editingId ? t('households.edit') : t('households.register')}
                    </Typography>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={t('households.form.name')}
                                    helperText={t('households.form.name_help')}
                                    name="name"
                                    value={formData.name}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    disabled={loadError}
                                    inputRef={nameInputRef}/>
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={RequiredLabel({label: t('households.form.address')})}
                                    name="address"
                                    value={formData.address}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.address}
                                    helperText={!!validationErrors.address ? t('common.required') : ''}
                                    disabled={loadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={<span>{t('households.form.address2')}</span>}
                                    name="address2"
                                    value={formData.address2}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    disabled={loadError}
                                />
                            </Grid>
                            <Grid size={{xs: 4, sm: 2}}>
                                <TextField
                                    label={RequiredLabel({label: t('households.form.zip_code')})}
                                    name="zipCode"
                                    value={formData.zipCode}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.zipCode}
                                    helperText={!!validationErrors.zipCode ? t('common.required') : ''}
                                    disabled={loadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField
                                    label={RequiredLabel({label: t('households.form.city')})}
                                    name="city"
                                    value={formData.city}
                                    onChange={handleHouseholdChange}
                                    fullWidth
                                    margin="normal"
                                    error={!!validationErrors.city}
                                    helperText={!!validationErrors.city ? t('common.required') : ''}
                                    disabled={loadError}
                                />
                            </Grid>
                            <Grid size={{xs: 8, sm: 4}}>
                                <TextField label={t('households.form.country')}
                                           name="country"
                                           fullWidth
                                           value={formData.country} onChange={handleHouseholdChange}
                                           margin="normal"
                                           disabled={loadError}/>
                            </Grid>

                            <TagControl disabled={loadError} label={t('households.form.tags')}
                                        selectedTags={formData.tags} onChange={handleTagsChanged}/>

                            <Grid size={{xs: 4, sm: 2}} sx={{display: 'flex', alignItems: 'center'}}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            name={'inactive'}
                                            checked={!!formData.inactive}
                                            onChange={e => handleInactiveToggle(e)}
                                            color='primary'
                                            disabled={loadError}
                                        />
                                    }
                                    label={t('households.form.inactive')}
                                />
                            </Grid>
                        </Grid>

                        <Divider sx={{my: 3}}/>
                        <Typography variant="h6"
                                    sx={{mb: 2}}>{t('households.form.persons.header')}</Typography>
                        {formData.persons.length === 0 ? null : (
                            formData.persons.map((person, idx) => (
                                <Box key={person.id || idx} sx={{display: 'flex', gap: 2, mb: 2, alignItems: 'center'}}>
                                    <TextField
                                        label={RequiredLabel({label: t('households.persons.first_name')})}
                                        name="firstName"
                                        value={person.firstName}
                                        onChange={e => updatePerson(idx, e)}
                                        error={!!validationErrors[`person-${idx}-firstName`]}
                                        helperText={!!validationErrors[`person-${idx}-firstName`] ? t('common.required') : ''}
                                        sx={{flex: 1}}
                                        disabled={loadError}
                                        inputRef={el => personFirstNameInputRef.current[idx] = el}
                                    />
                                    <TextField
                                        label={RequiredLabel({label: t('households.persons.last_name')})}
                                        name="lastName"
                                        value={person.lastName}
                                        onChange={e => updatePerson(idx, e)}
                                        error={!!validationErrors[`person-${idx}-lastName`]}
                                        helperText={!!validationErrors[`person-${idx}-lastName`] ? t('common.required') : ''}
                                        sx={{flex: 1}}
                                        disabled={loadError}
                                    />
                                    <TextField label={t('households.persons.email')} name="email"
                                               value={person.email} onChange={e => updatePerson(idx, e)}
                                               sx={{flex: 1}} disabled={loadError}/>
                                    <TextField label={t('households.persons.phone')} name="phone"
                                               value={person.phone} onChange={e => updatePerson(idx, e)}
                                               sx={{flex: 1}} disabled={loadError}/>
                                    <IconButton onClick={() => removePerson(idx)} sx={{ml: 1}}
                                                disabled={loadError}>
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
                            disabled={loadError}
                        >
                            {t('households.form.persons.add')}
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            sx={{ml: 2, mb: 2}}
                            onClick={handleClearLastPerson}
                            disabled={formData.persons.length === 0 || loadError}
                        >
                            {t('households.form.persons.clear')}
                        </Button>
                        <Box sx={{mt: 4}}>
                            <Button type="submit" variant="contained" disabled={loadError}>
                                {editingId ? t('households.form.update') : t('households.form.register')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{ml: 2}}
                                onClick={handleClear}
                                disabled={loadError}
                            >
                                {t('buttons.clear')}
                            </Button>
                        </Box>
                    </form>
                </Paper>
            </Box>

            <Box sx={{mx: 'auto', mt: 2}}>
                <EnhancedTable header={t('households.table.header.title')}
                               columns={columns}
                               rows={toHouseholdList()}
                               shouldFilterActive={true}
                               activeColumnNane={'inactive'}
                               initialOrderBy={'name'}
                               initialOrder={Order.DESCENDING}
                               isDisabled={loadError}
                               disabledRow={disabledRow}
                               isRowSelectable={false}
                               canEdit={(_) => {
                                   return true;
                               }}
                               onEdit={handleEdit}
                               canDelete={(_) => {
                                   return true;
                               }}
                               onDelete={openDeleteDialog}
                               canShowDoc={(_) => {
                                   return false;
                               }}
                               onShowDoc={(_) => {
                               }}
                               onActivateToggle={handleListActiveToggle}
                               onSelected={(_) => {
                               }}
                               defaultRowPerPage={noOfRosPerPage}
                               onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                />
            </Box>

            <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog}/>

            <DeleteDialog what={deleteDialog.name}
                          openDialog={deleteDialog.open}
                          onClose={closeDeleteDialog}
                          onDelete={handleDelete}/>
        </Container>
    );
}

export default Households;
