import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Chip,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    OutlinedInput,
    Paper,
    Select,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import {useLocation, useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";
import {tagsChanged} from "./TagUtil";

const initialPerson = () => ({
    id: null, // Always null when registering new person
    firstName: '',
    lastName: '',
    email: null,
    phone: null,
});

const initialHousehold = {
    id: null, // Always null when registering new household
    name: '',
    address: '',
    address2: null,
    zipCode: '',
    city: '',
    country: null,
    persons: [],
    tags: [],
    inactive: false,
};

const requiredFields = {
    household: ['address', 'zipCode', 'city'],
    person: ['firstName', 'lastName'],
};

function mapApiHousehold(hh) {
    return {
        id: hh.id,
        name: hh.name,
        address: hh.address,
        address2: hh.address2,
        zipCode: hh.zip_code,
        city: hh.city,
        country: hh.country,
        persons: (hh.persons || []).map(person => ({
            id: person.id,
            firstName: person.first_name,
            lastName: person.last_name,
            email: person.email_address,
            phone: person.phone_number,
        })),
        tags: (hh.tags || []).map(tag => ({
            id: tag.id,
            name: tag.name,
            inactive: tag.inactive,
        })),
        inactive: !!hh.inactive,
    };
}


function Households() {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const personFirstNameRefs = useRef([]);
    const [households, setHouseholds] = useState(() => {
        const saved = localStorage.getItem('households');
        return saved ? JSON.parse(saved) : [];
    });
    const [formData, setFormData] = useState(initialHousehold);
    const [errors, setErrors] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [sortConfig, setSortConfig] = useState({key: 'name', direction: 'asc'});
    const [householdsLoadError, setHouseholdsLoadError] = useState(false);
    const [registerError, setRegisterError] = useState('');
    const [filterText, setFilterText] = useState('');
    const [filterInactive, setFilterInactive] = useState('');
    const [shouldFocusName, setShouldFocusName] = useState(true); // true so initial mount focuses
    const [shouldFocusPersonFirstName, setShouldFocusPersonFirstName] = useState(false);
    const [selectedItems, setSelectedItems] = useState([]);

    const sortableColumns = [
        {key: 'name', label: t('households.table.name', 'Name')},
        {key: 'address', label: t('households.table.address', 'Address')},
        {key: 'address2', label: t('households.table.address2', 'Address 2')},
        {key: 'zipCode', label: t('households.table.zip', 'Zip')},
        {key: 'city', label: t('households.table.city', 'City')},
        {key: 'country', label: t('households.table.country', 'Country')},
        {key: 'tags', label: t('households.table.tags', 'Tags')},
        {key: 'inactive', label: t('households.table.inactive', 'Inactive')},
    ];

    function handleSort(column) {
        setSortConfig(prev => {
            if (prev.key === column) {
                return {key: column, direction: prev.direction === 'asc' ? 'desc' : 'asc'};
            }
            return {key: column, direction: 'asc'};
        });
    }

    function getSortedHouseholds() {
        const sorted = [...households];
        sorted.sort((a, b) => {
            const valA = a[sortConfig.key]?.toString().toLowerCase() || '';
            const valB = b[sortConfig.key]?.toString().toLowerCase() || '';
            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }

    useEffect(() => {
        localStorage.setItem('households', JSON.stringify(households));
    }, [households]);

    useEffect(() => {
        if (formData.persons.length > 0) {
            const lastIdx = formData.persons.length - 1;
            if (personFirstNameRefs.current[lastIdx]) {
                personFirstNameRefs.current[lastIdx].focus();
            }
        }
    }, [formData.persons.length]);

    function fetchHouseholds() {
        let queryParam = '';
        if (selectedItems.length > 0) {
            queryParam = `?ids=${selectedItems.join(',')}`;
        }

        fetch(`${API_BASE_URL}/households${queryParam}`)
            .then(res => res.json())
            .then(data => {
                let arr = [];
                if (data && Array.isArray(data.households)) {
                    arr = data.households.map(mapApiHousehold);
                } else if (Array.isArray(data)) {
                    arr = data.map(mapApiHousehold);
                }
                setHouseholds(arr);
                localStorage.setItem('households', JSON.stringify(arr));
                setHouseholdsLoadError(false);
            })
            .catch(() => {
                setHouseholds([]);
                setHouseholdsLoadError(true);
            });
    }

    useEffect(() => {
        fetchHouseholds();
    }, []);

    const [tags, setTags] = useState([]);
    useEffect(() => {
        fetch(`${API_BASE_URL}/tags?active_only=true`)
            .then(res => res.json())
            .then(data => {
                if (data && Array.isArray(data.tags)) {
                    setTags(data.tags);
                } else {
                    setTags([]);
                }
            })
            .catch(() => setTags([]));
    }, []);

    const location = useLocation();
    const householdsIds = location.state?.ids || [];
    if (householdsIds.length > 0) {
        if (!selectedItems || selectedItems.length === 0) {
            setSelectedItems(householdsIds)
        }
    }

    const nameInputCallbackRef = node => {
        if (node && shouldFocusName) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    node.focus();
                    try {
                        if (node.value.length === 0) {
                            node.setSelectionRange(0, 0);
                        } else {
                            node.setSelectionRange(node.value.length, node.value.length);
                        }
                    } catch {
                    }
                    setShouldFocusName(false);
                });
            });
        }
    };

    const personFirstNameCallbackRef = (idx) => (el) => {
        personFirstNameRefs.current[idx] = el;
        if (el && idx === 0 && shouldFocusPersonFirstName) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    el.focus();
                    try {
                        if (el.value.length === 0) {
                            el.setSelectionRange(0, 0);
                        } else {
                            el.setSelectionRange(el.value.length, el.value.length);
                        }
                    } catch {
                    }
                    setShouldFocusPersonFirstName(false);
                });
            });
        }
    };

    const handleHouseholdChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handlePersonChange = (idx, e) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            persons: prev.persons.map((p, i) => i === idx ? {...p, [name]: value} : p),
        }));
    };

    const addPerson = () => {
        setFormData(prev => ({...prev, persons: [...prev.persons, initialPerson()]}));
    };

    const removePerson = (idx) => {
        setFormData(prev => ({
            ...prev,
            persons: prev.persons.filter((_, i) => i !== idx),
        }));
    };

    const handleTagsChanged = (event) => {
        const tagsToAdd = tagsChanged(event);
        setFormData(prev => ({...prev, tags: tagsToAdd}));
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
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setRegisterError("");
        if (!validate()) return;

        const payload = {
            name: formData.name,
            address: formData.address,
            zip_code: formData.zipCode,
            city: formData.city,
            country: formData.country,
            inactive: formData.inactive,
            persons: formData.persons.map(p => ({
                id: editingId ? p.id : null, // Use existing id for PUT, null for POST
                first_name: p.firstName,
                last_name: p.lastName,
                email_address: p.email,
                phone_number: p.phone,
            })),
            tags: formData.tags.map(tag => ({
                id: tag.id,
                name: tag.name,
                inactive: tag.inactive,
            })),
        };

        try {
            let response;
            if (editingId) {
                // Update existing household
                response = await fetch(`${API_BASE_URL}/households/${editingId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Origin': window.location.origin,
                        'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                    },
                    body: JSON.stringify(payload),
                });
            } else {
                // Create new household
                response = await fetch(`${API_BASE_URL}/households`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Origin': window.location.origin,
                        'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                    },
                    body: JSON.stringify(payload),
                });
            }

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Household API error:', response.status, response.statusText, errorText);
                setRegisterError(editingId ? t('households.error.update', 'Failed to update household. Server unavailable.') : t('households.error.register', 'Failed to register household. Server unavailable.'));
                throw new Error(editingId ? 'Failed to update household' : 'Failed to register household'); // TODO: Show in error dialog
            }

            const savedHousehold = await response.json();
            if (householdsIds.length > 0 && savedHousehold) {
                // A new household was saved and the households to show were restricted initially, so add to the restricted list
                selectedItems.push(householdsIds.id)
            }

            // Transform the API response to match our local data structure
            const transformedHousehold = {
                id: savedHousehold.id,
                name: savedHousehold.name,
                address: savedHousehold.address,
                zipCode: savedHousehold.zip_code,
                city: savedHousehold.city,
                country: savedHousehold.country,
                inactive: !!savedHousehold.inactive,
                persons: (savedHousehold.persons || []).map(p => ({
                    id: p.id, // Always set from server
                    firstName: p.first_name,
                    lastName: p.last_name,
                    email: p.email_address,
                    phone: p.phone_number,
                })),
                tags: (savedHousehold.tags || []).map(tag => ({
                    id: tag.id, // Always set from server
                    name: tag.name,
                    inactive: tag.inactive
                })),
            };

            if (editingId) {
                setHouseholds(households.map(h => h.id === editingId ? transformedHousehold : h));
                setEditingId(null);
                setFormData(initialHousehold);
                setShouldFocusName(true); // Focus Name after update
            } else {
                setHouseholds([...households, transformedHousehold]);
                setFormData(initialHousehold); // Clear form after registering
                setShouldFocusName(true); // Focus Name after register
            }
            setErrors({});
        } catch (err) {
            if (!registerError) setRegisterError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
        }
    };

    const handleEdit = (household) => {
        setFormData({
            ...household,
            persons: household.persons.map(person => ({...person})), // Preserve all fields including id
        });
        setEditingId(household.id);
        setShouldFocusName(true);
    };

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

    const handleClearPersons = () => {
        setFormData(prev => {
            const lastIdx = prev.persons.length - 1;
            return {
                ...prev,
                persons: prev.persons.map((p, i) => i === lastIdx ? initialPerson() : p)
            };
        });
        setTimeout(() => {
            const lastIdx = personFirstNameRefs.current.length - 1;
            const el = personFirstNameRefs.current[lastIdx];
            if (el) {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        el.focus();
                        try {
                            if (el.value.length === 0) {
                                el.setSelectionRange(0, 0);
                            } else {
                                el.setSelectionRange(el.value.length, el.value.length);
                            }
                        } catch {
                        }
                    });
                });
            }
        }, 0);
    };

    function removeTag(tagToDelete) {
        return (tags) => tags.filter((tag) => tag.id !== tagToDelete.id);
    }

    const handleTagDelete = (tagToDelete) => () => {
        setTags(removeTag(tagToDelete));
    };

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            <Box sx={{minWidth: 1200, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('households.title', 'Register Households')}</Typography>
                    {householdsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Paper sx={{
                p: 4, minWidth: 1200, mx: 'auto', mt: 2,
                opacity: householdsLoadError ? 0.5 : 1,
                pointerEvents: householdsLoadError ? 'none' : 'auto'
            }}>
                <Typography variant="h5" gutterBottom
                            sx={{mb: 2}}>{editingId ? t('households.edit', 'Edit Household') : t('households.register_household', 'Register New Household')}</Typography>
                {registerError && (
                    <Typography color="error" sx={{mb: 2}}>
                        {registerError}
                    </Typography>
                )}
                <form onSubmit={handleSubmit}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <TextField label={t('households.form.name', 'Name')} name="name" value={formData.name}
                                       onChange={handleHouseholdChange} fullWidth margin="normal"
                                       disabled={householdsLoadError} inputRef={nameInputCallbackRef}/>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label={<span>{t('households.form.address', 'Address')}<span
                                    style={{color: '#d32f2f'}}> *</span></span>}
                                name="address"
                                value={formData.address}
                                onChange={handleHouseholdChange}
                                fullWidth
                                margin="normal"
                                error={!!errors.address}
                                helperText={!!errors.address ? t('households.form.required', 'Required') : ''}
                                disabled={householdsLoadError}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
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
                        <Grid item xs={12} md={3}>
                            <TextField
                                label={<span>{t('households.form.zip', 'Zip Code')}<span
                                    style={{color: '#d32f2f'}}> *</span></span>}
                                name="zipCode"
                                value={formData.zipCode}
                                onChange={handleHouseholdChange}
                                fullWidth
                                margin="normal"
                                error={!!errors.zipCode}
                                helperText={!!errors.zipCode ? t('households.form.required', 'Required') : ''}
                                disabled={householdsLoadError}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                label={<span>{t('households.form.city', 'City')}<span
                                    style={{color: '#d32f2f'}}> *</span></span>}
                                name="city"
                                value={formData.city}
                                onChange={handleHouseholdChange}
                                fullWidth
                                margin="normal"
                                error={!!errors.city}
                                helperText={!!errors.city ? t('households.form.required', 'Required') : ''}
                                disabled={householdsLoadError}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField label={t('households.form.country', 'Country')} name="country"
                                       value={formData.country} onChange={handleHouseholdChange} fullWidth
                                       margin="normal" disabled={householdsLoadError}/>
                        </Grid>

                        <FormControl sx={{flex: 1}} margin="normal" disabled={householdsLoadError}>
                            <InputLabel>{t('households.form.tags', 'Tags')}</InputLabel>
                            <Select
                                multiple
                                name="tags"
                                value={formData.tags}
                                onChange={handleTagsChanged}
                                input={<OutlinedInput label={t('households.form.tags', 'Tags')}/>}
                                renderValue={(selected) => (
                                    <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
                                        {selected.map((value) => (
                                            <Chip key={value.id} label={value.name}/>
                                        ))}
                                    </Box>
                                )}
                            >
                                {tags.map((tag) => (
                                    <MenuItem key={tag.id} value={tag}>{tag.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Grid item xs={12} md={3} sx={{display: 'flex', alignItems: 'center'}}>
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
                                sx={{mb: 2}}>{t('households.persons.title', 'Persons in Household')}</Typography>
                    {formData.persons.length === 0 ? null : (
                        formData.persons.map((person, idx) => (
                            <Box key={person.id || idx} sx={{display: 'flex', gap: 2, mb: 2, alignItems: 'center'}}>
                                <TextField
                                    label={<span>{t('households.persons.first_name', 'First Name')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    name="firstName"
                                    value={person.firstName}
                                    onChange={e => handlePersonChange(idx, e)}
                                    error={!!errors[`person-${idx}-firstName`]}
                                    helperText={!!errors[`person-${idx}-firstName`] ? t('households.form.required', 'Required') : ''}
                                    sx={{flex: 1}}
                                    disabled={householdsLoadError}
                                    inputRef={personFirstNameCallbackRef(idx)}
                                />
                                <TextField
                                    label={<span>{t('households.persons.last_name', 'Last Name')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    name="lastName"
                                    value={person.lastName}
                                    onChange={e => handlePersonChange(idx, e)}
                                    error={!!errors[`person-${idx}-lastName`]}
                                    helperText={!!errors[`person-${idx}-lastName`] ? t('households.form.required', 'Required') : ''}
                                    sx={{flex: 1}}
                                    disabled={householdsLoadError}
                                />
                                <TextField label={t('households.persons.email', 'Email')} name="email"
                                           value={person.email} onChange={e => handlePersonChange(idx, e)}
                                           sx={{flex: 1}} disabled={householdsLoadError}/>
                                <TextField label={t('households.persons.phone', 'Phone')} name="phone"
                                           value={person.phone} onChange={e => handlePersonChange(idx, e)}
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
                        {t('households.persons.add', 'ADD PERSON')}
                    </Button>
                    <Button
                        variant="outlined"
                        color="secondary"
                        sx={{ml: 2, mb: 2}}
                        onClick={handleClearPersons}
                        disabled={formData.persons.length === 0 || householdsLoadError}
                    >
                        {t('households.persons.clear', 'CLEAR')}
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
                            {t('households.form.clear', 'CLEAR')}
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

            {/* FILTER BAR FOR HOUSEHOLDS LIST */}
            <Box sx={{
                mb: 2,
                mt: 2,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                minWidth: 1200,
                // mx: 'auto',
                opacity: householdsLoadError ? 0.5 : 1,
                pointerEvents: householdsLoadError ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('households.filter.search', 'Filter households')}
                    variant="outlined"
                    size="small"
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    sx={{minWidth: 380, maxWidth: 500}}
                    disabled={householdsLoadError}
                />
                <FormControl sx={{minWidth: 120, mr: 2}} size="small" disabled={householdsLoadError}>
                    <InputLabel
                        id="inactive-filter-label">{t('households.filter.status', 'Status')}</InputLabel>
                    <Select
                        labelId="inactive-filter-label"
                        id="inactive-filter"
                        value={filterInactive}
                        label={t('households.filter.status', 'Status')}
                        onChange={e => setFilterInactive(e.target.value)}
                    >
                        <MenuItem value="">{t('households.filter.all', 'All')}</MenuItem>
                        <MenuItem value="false">{t('households.filter.active', 'Active')}</MenuItem>
                        <MenuItem value="true">{t('households.filter.inactive', 'Inactive')}</MenuItem>
                    </Select>
                </FormControl>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setFilterText('')}
                    sx={{ml: 1}}
                    disabled={householdsLoadError}
                >
                    {t('households.filter.clear', 'Clear Filter')}
                </Button>
            </Box>
            {/* END FILTER BAR */}

            {/* Households List */}
            <Paper sx={{
                p: 3,
                minWidth: 1200,
                mx: 'auto',
                opacity: householdsLoadError ? 0.5 : 1,
                pointerEvents: householdsLoadError ? 'none' : 'auto'
            }}>
                <Typography variant="h6"
                            gutterBottom>{t('households.list.title', 'Registered Households')}</Typography>
                <Table>
                    <TableHead>
                        <TableRow>
                            {sortableColumns.map(col => (
                                <TableCell
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    style={{
                                        cursor: householdsLoadError ? 'not-allowed' : 'pointer',
                                        userSelect: 'none'
                                    }}
                                >
                                    {col.label}
                                    {sortConfig.key === col.key && (
                                        sortConfig.direction === 'asc' ? ' ▲' : ' ▼'
                                    )}
                                </TableCell>
                            ))}
                            <TableCell>{t('households.table.persons', 'Persons')}</TableCell>
                            <TableCell align="center">{t('households.table.actions', 'Actions')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {getSortedHouseholds()
                            .filter(household => {
                                const text = filterText.toLowerCase();
                                const matchesText =
                                    household.name.toLowerCase().includes(text) ||
                                    household.address.toLowerCase().includes(text) ||
                                    (household.address2 ? household.address2.toLowerCase().includes(text) : false) ||
                                    household.zipCode.toLowerCase().includes(text) ||
                                    household.city.toLowerCase().includes(text) ||
                                    (household.country ? household.country.toLowerCase().includes(text) : false) ||
                                    household.tags.find(tag => tag.name.toLowerCase().includes(text)) ||
                                    household.persons.find(person =>
                                        person.firstName.toLowerCase().includes(text) || person.lastName.toLowerCase().includes(text)
                                    );
                                const matchesInactive =
                                    filterInactive === '' ? true :
                                        filterInactive === 'true' ? !!household.inactive :
                                            !household.inactive;
                                return matchesText && matchesInactive;
                            })
                            .map(hh => (
                                <TableRow key={hh.id} selected={editingId === hh.id} style={{
                                    pointerEvents: householdsLoadError ? 'none' : 'auto',
                                    opacity: householdsLoadError ? 0.5 : 1
                                }}>
                                    <TableCell>{hh.name}</TableCell>
                                    <TableCell>{hh.address}</TableCell>
                                    <TableCell>{hh.address2}</TableCell>
                                    <TableCell>{hh.zipCode}</TableCell>
                                    <TableCell>{hh.city}</TableCell>
                                    <TableCell>{hh.country}</TableCell>
                                    <TableCell>
                                        {hh.tags.map((tag, i) => (
                                            <div key={tag.id}>{tag.name}</div>
                                        ))}
                                    </TableCell>
                                    <TableCell>{hh.inactive ? t('common.yes', 'Yes') : t('common.no', 'No')}</TableCell>
                                    <TableCell>
                                        {hh.persons.map((p, i) => (
                                            <div key={p.id}>{p.firstName} {p.lastName}</div>
                                        ))}
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton onClick={() => handleEdit(hh)} color="primary"
                                                    disabled={householdsLoadError}><EditIcon/></IconButton>
                                        <IconButton onClick={() => handleDelete(hh.id)} color="error"
                                                    disabled={householdsLoadError}><DeleteIcon/></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
            </Paper>

            <Dialog open={deleteDialog.open} onClose={cancelDelete}>
                <DialogTitle>{t('households.delete.title', 'Delete Household')}</DialogTitle>
                <DialogContent>{t('households.delete.confirm', 'Are you sure you want to delete this household?')}</DialogContent>
                <DialogActions>
                    <Button onClick={cancelDelete}
                            disabled={householdsLoadError}>{t('households.delete.cancel', 'Cancel')}</Button>
                    <Button onClick={confirmDelete} color="error"
                            disabled={householdsLoadError}>{t('households.delete.confirm_button', 'Delete')}</Button>
                </DialogActions>
            </Dialog>
            {/*</Paper>*/}
        </Container>
    );
}

export default Households;
