import React, {useContext, useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useTheme
} from '@mui/material';
import {Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {ColorModeContext} from '../theme/ThemeContext';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";

const initialFormState = {
    id: null,
    name: '',
    inactive: false,
};

function Tags() {
    const {t} = useTranslation();
    const codeInputRef = useRef(null);

    // Callback ref for Code field
    const codeInputCallbackRef = node => {
        codeInputRef.current = node;
        if (node && shouldFocusCode) {
            // Double requestAnimationFrame to ensure browser paint
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    node.focus();
                    try {
                        // If empty, set caret to start
                        if (node.value.length === 0) {
                            node.setSelectionRange(0, 0);
                        } else {
                            // Otherwise, select end
                            node.setSelectionRange(node.value.length, node.value.length);
                        }
                    } catch {
                    }
                    setShouldFocusCode(false);
                });
            });
        }
    };

    const [tags, setTags] = useState(() => {
        const savedTags = localStorage.getItem('tags');
        return savedTags ? JSON.parse(savedTags) : [];
    });
    const [formData, setFormData] = useState(initialFormState);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [tagsLoadError, setTagsLoadError] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [filterText, setFilterText] = useState('');
    const [filterInactive, setFilterInactive] = useState('');
    const navigate = useNavigate();
    const theme = useTheme();
    const colorMode = useContext(ColorModeContext);

    // Sorting state
    const [sortConfig, setSortConfig] = useState({key: 'name', direction: 'asc'});

    const sortableColumns = [{key: 'name', label: t('tags.table.name', 'Name')}];

    function handleSort(column) {
        setSortConfig(prev => {
            if (prev.key === column) {
                return {key: column, direction: prev.direction === 'asc' ? 'desc' : 'asc'};
            }
            return {key: column, direction: 'asc'};
        });
    }

    function getSortedTags() {
        const sorted = [...tags];
        sorted.sort((a, b) => {
            let valA = a[sortConfig.key];
            let valB = b[sortConfig.key];
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted;
    }

    useEffect(() => {
        fetch(`${API_BASE_URL}/tags`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch tags');
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data.tags)) {
                    setTags(data.tags.map(p => ({...p, inactive: !!p.inactive})));
                    setTagsLoadError(false);
                } else {
                    setTags([]);
                    setTagsLoadError(true);
                }
            })
            .catch(err => {
                setTags([]);
                setTagsLoadError(true);
                // Optionally, show an error or fallback to localStorage
                // console.error(err);
            });
    }, []);

    useEffect(() => {
        localStorage.setItem('tags', JSON.stringify(tags));
    }, [tags]);

    // --- FOCUS MANAGEMENT (BULLETPROOF, DOUBLE RAF, CARET FIX) ---
    const [shouldFocusCode, setShouldFocusCode] = useState(true);

    // Set flag after add/clear
    const handleAddOrClear = (...args) => {
        setFormData(initialFormState);
        setEditingId(null);
        setErrors({});
        setShouldFocusCode(true);
    };

    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name) newErrors.name = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        const payload = {
            name: formData.name,
            inactive: !!formData.inactive,
        };
        try {
            let response, saved;
            if (editingId !== null) {
                // PUT update, use id from formData
                response = await fetch(`${API_BASE_URL}/tags/${formData.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                    },
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error('Failed to update tag');
                saved = await response.json();
                setTags(tags.map((tag) =>
                    tag.id === formData.id ? {
                        ...tag,
                        id: saved.id,
                        name: saved.name,
                        inactive: !!saved.inactive,
                    } : tag
                ));
                setEditingId(null);
            } else {
                // POST create, id is null initially
                response = await fetch(`${API_BASE_URL}/tags`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                    },
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error('Failed to create tag');
                saved = await response.json();
                setTags([...tags, {
                    id: saved.id,
                    name: saved.name,
                    inactive: !!saved.inactive,
                }]);
            }
            setFormData(initialFormState);
            setErrors({});
            setEditingId(null);
            setShouldFocusCode(true);
        } catch (err) {
            setErrorDialog({
                open: true,
                message: editingId !== null ? 'Failed to update tag.' : 'Failed to create tag.'
            });
        }
    };

    const handleEdit = (tag) => {
        setFormData({...tag, inactive: !!tag.inactive});
        setEditingId(tag.id);
        setShouldFocusCode(true);
    };

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        try {
            const response = await fetch(`${API_BASE_URL}/tags/${deleteDialog.id}`, {
                method: 'DELETE',
                headers: {
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
            });
            if (![200, 201, 204].includes(response.status)) throw new Error('Failed to delete tag');
            setTags(tags.filter((tag) => tag.id !== deleteDialog.id));
            setFormData(initialFormState);
            setEditingId(null);
            setShouldFocusCode(true);
        } catch (err) {
            setErrorDialog({open: true, message: 'Failed to delete tag.'});
        }
        setDeleteDialog({open: false, id: null});
    };

    const openDeleteDialog = (id) => {
        setDeleteDialog({open: true, id});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog({open: false, id: null});
    };

    // --- ERROR DIALOG STATE ---
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});

    return (
        <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
            {/* FORM CONTAINER - make as wide as list */}
            <Box sx={{maxWidth: 1000, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('tags.title', 'Register Tags')}</Typography>
                    {tagsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>
            <Paper sx={{p: 4, maxWidth: 1000, mx: 'auto', mt: 2}}>
                <form onSubmit={handleSubmit}>
                    <Typography variant="h5" sx={{mb: 4}}
                                gutterBottom>{editingId !== null ? t('tags.edit', 'Edit Tag') : t('tags.register', 'Register New Tag')}</Typography>
                    <Box sx={{display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)'}}>
                        <TextField
                            name="name"
                            label={<span>{t('tags.form.name', 'Tag Name')}<span style={{color: '#d32f2f'}}> *</span></span>}
                            value={formData.name}
                            onChange={handleInputChange}
                            fullWidth
                            error={!!errors.name}
                            helperText={!!errors.name ? t('tags.form.required', 'Required') : ''}
                            disabled={tagsLoadError}
                        />
                        <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={!!formData.inactive}
                                        onChange={e => setFormData(prev => ({...prev, inactive: e.target.checked}))}
                                        color="primary"
                                        disabled={tagsLoadError}
                                    />
                                }
                                label={t('tags.form.inactive', 'Inactive')}
                                sx={{ml: 2, flexShrink: 0}}
                            />
                        </Box>
                    </Box>
                    <Box sx={{height: 24}}/>
                    <Box sx={{display: 'flex', gap: 2}}>
                        <Button
                            variant="contained"
                            color="primary"
                            type="submit"
                            sx={{mr: 2}}
                            disabled={tagsLoadError}
                        >
                            {editingId !== null ? t('tags.form.update', 'Update Tag') : t('tags.form.add', 'Add Tag')}
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={handleAddOrClear}
                            disabled={tagsLoadError}
                        >
                            {t('tags.form.clear', 'CLEAR')}
                        </Button>
                        {editingId !== null && (
                            <Button
                                sx={{mt: 2, ml: 2}}
                                onClick={() => {
                                    setEditingId(null);
                                    setFormData(initialFormState);
                                }}
                                disabled={tagsLoadError}
                            >
                                {t('tags.form.cancel', 'Cancel')}
                            </Button>
                        )}
                    </Box>
                </form>
            </Paper>

            {/* FILTER BAR FOR TAGS LIST */}
            <Box sx={{
                mb: 2,
                mt: 3,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                maxWidth: 1000,
                mx: 'auto',
                opacity: tagsLoadError ? 0.5 : 1,
                pointerEvents: tagsLoadError ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('tags.filter.search', 'Search by Name')}
                    variant="outlined"
                    size="small"
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    sx={{minWidth: 380, maxWidth: 500}}
                    disabled={tagsLoadError}
                />
                <FormControl size="small" sx={{minWidth: 120}} disabled={tagsLoadError}>
                    <InputLabel>{t('tags.filter.inactive', 'Inactive')}</InputLabel>
                    <Select
                        value={filterInactive}
                        label={t('tags.filter.inactive', 'Inactive')}
                        onChange={e => setFilterInactive(e.target.value)}
                    >
                        <MenuItem value="">{t('tags.filter.all', 'All')}</MenuItem>
                        <MenuItem value="false">{t('tags.filter.active', 'Active')}</MenuItem>
                        <MenuItem value="true">{t('tags.filter.inactive', 'Inactive')}</MenuItem>
                    </Select>
                </FormControl>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                        setFilterText('');
                        setFilterInactive('');
                    }}
                    sx={{ml: 1}}
                    disabled={tagsLoadError}
                >
                    {t('tags.filter.clear', 'Clear Filter')}
                </Button>
            </Box>
            {/* END FILTER BAR */}

            <TableContainer component={Paper} sx={{
                mt: 2,
                maxWidth: 1000,
                mx: 'auto',
                opacity: tagsLoadError ? 0.5 : 1,
                pointerEvents: tagsLoadError ? 'none' : 'auto'
            }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            {sortableColumns.map(col => (
                                <TableCell
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    sx={{cursor: tagsLoadError ? 'not-allowed' : 'pointer', fontWeight: 'bold'}}
                                >
                                    {col.label}
                                    {sortConfig.key === col.key ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                                </TableCell>
                            ))}
                            <TableCell>{t('tags.table.inactive', 'Inactive')}</TableCell>
                            <TableCell>{t('tags.table.actions', 'Actions')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {getSortedTags()
                            .filter(tag => {
                                const text = filterText.toLowerCase();
                                const matchesText = tag.name.toLowerCase().includes(text);
                                const matchesInactive =
                                    filterInactive === '' ? true :
                                        filterInactive === 'true' ? !!tag.inactive :
                                            !tag.inactive;
                                return matchesText && matchesInactive;
                            })
                            .map((tag) => (
                                <TableRow key={tag.id} style={{
                                    pointerEvents: tagsLoadError ? 'none' : 'auto',
                                    opacity: tagsLoadError ? 0.5 : 1
                                }}>
                                    <TableCell>{tag.name}</TableCell>
                                    <TableCell>{tag.inactive ? t('buttons.yes', 'Yes') : t('buttons.no', 'No')}</TableCell>
                                    <TableCell>
                                        <IconButton onClick={() => handleEdit(tag)}
                                                    disabled={tagsLoadError}><EditIcon/></IconButton>
                                        <IconButton onClick={() => openDeleteDialog(tag.id)}
                                                    disabled={tagsLoadError}><DeleteIcon/></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
                <DialogTitle>{t('tags.delete.title', 'Confirm Delete')}</DialogTitle>
                <DialogContent>{t('tags.delete.message', 'Are you sure you want to delete this tag?')}</DialogContent>
                <DialogActions>
                    <Button onClick={closeDeleteDialog} color="primary" disabled={tagsLoadError}>
                        {t('tags.delete.cancel', 'Cancel')}
                    </Button>
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={tagsLoadError}>
                        {t('tags.delete.delete', 'Delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={errorDialog.open} onClose={() => setErrorDialog({open: false, message: ''})}>
                <DialogTitle>{t('tags.error.title', 'Error')}</DialogTitle>
                <DialogContent>{errorDialog.message}</DialogContent>
                <DialogActions>
                    <Button onClick={() => setErrorDialog({open: false, message: ''})} color="primary"
                            autoFocus>{t('buttons.ok', 'OK')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default Tags;
