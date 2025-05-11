import React, {useEffect, useState} from 'react';
import {
    Box,
    Button,
    Chip,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    OutlinedInput,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import {Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";

const initialFormState = {
    principal_id: '',
    login_provider: 'GOOGLE',
    first_name: '',
    last_name: '',
    email_address: '',
    scopes: [],
};

function Users() {
    const {t} = useTranslation();
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState(initialFormState);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    // const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [sortConfig, setSortConfig] = useState({key: 'principal_id', direction: 'asc'});
    const [filterText, setFilterText] = useState('');
    const [serverUnavailable, setServerUnavailable] = useState(false);

    useEffect(() => {
        fetch(`${API_BASE_URL}/users`)
            .then(async res => {
                if (!res.ok) {
                    setUsers([]);
                    setServerUnavailable(true);
                    return;
                }
                const text = await res.text();
                try {
                    const data = JSON.parse(text);
                    if (Array.isArray(data.users)) {
                        setUsers(data.users);
                    } else if (Array.isArray(data)) {
                        setUsers(data);
                    } else {
                        setUsers([]);
                    }
                    setServerUnavailable(false);
                } catch (e) {
                    setUsers([]);
                    setServerUnavailable(true);
                }
            })
            .catch(() => {
                setUsers([]);
                setServerUnavailable(true);
            });
    }, []);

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
        if (!formData.first_name) newErrors.first_name = 'Required';
        if (!formData.last_name) newErrors.last_name = 'Required';
        if (!formData.email_address) newErrors.email_address = 'Required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        const payload = {
            principal_id: formData.principal_id,
            login_provider: formData.login_provider,
            first_name: formData.first_name,
            last_name: formData.last_name,
            email_address: formData.email_address,
            scopes: formData.scopes,
        };
        try {
            let response, saved;
            if (editingId !== null) {
                response = await fetch(`${API_BASE_URL}/users/${formData.principal_id}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error('Failed to update user');
                saved = await response.json();
                setUsers(users.map(u => u.principal_id === formData.principal_id ? saved : u));
                setEditingId(null);
            } else {
                response = await fetch(`${API_BASE_URL}/users`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error('Failed to create user');
                saved = await response.json();
                setUsers([...users, saved]);
            }
            setFormData(initialFormState);
            // setDialogOpen(false);
            setErrors({});
        } catch (err) {
            alert(editingId !== null ? 'Failed to update user.' : 'Failed to create user.');
        }
    };

    const handleEdit = (user) => {
        setFormData({...user});
        setEditingId(user.principal_id);
        // setDialogOpen(true);
    };

    const openDeleteDialog = (id) => {
        setDeleteDialog({open: true, id});
    };

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        try {
            const response = await fetch(`${API_BASE_URL}/users/${deleteDialog.id}`, {
                method: 'DELETE',
            });
            if (![200, 201, 204].includes(response.status)) throw new Error('Failed to delete user');
            setUsers(users.filter(u => u.principal_id !== deleteDialog.id));
        } catch (err) {
            alert('Failed to delete user.');
        }
        setDeleteDialog({open: false, id: null});
    };

    function getSortedUsers() {
        const sorted = [...users];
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

    function getFilteredUsers() {
        const text = filterText.toLowerCase();
        return getSortedUsers().filter(user =>
            user.principal_id.toLowerCase().includes(text) ||
            user.first_name.toLowerCase().includes(text) ||
            user.last_name.toLowerCase().includes(text) ||
            user.email_address.toLowerCase().includes(text) ||
            (Array.isArray(user.scopes) ? user.scopes.join(', ').toLowerCase().includes(text) : false)
        );
    }

    const handleSort = (key) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                return {key, direction: prev.direction === 'asc' ? 'desc' : 'asc'};
            }
            return {key, direction: 'asc'};
        });
    };

    const sortableColumns = [
        {key: 'principal_id', label: t('users.table.principal_id', 'Principal ID')},
        {key: 'login_provider', label: t('users.table.login_provider', 'Login Provider')},
        {key: 'first_name', label: t('users.table.first_name', 'First Name')},
        {key: 'last_name', label: t('users.table.last_name', 'Last Name')},
        {key: 'email_address', label: t('users.table.email_address', 'Email Address')},
        {key: 'scopes', label: t('users.table.scopes', 'Scopes')},
        {key: 'actions', label: t('users.table.actions', 'Actions')},
    ];

    return (
        <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
            {/* Header and error message are always fully enabled */}
            <Paper sx={{p: 2, mb: 2}}>
                <Typography variant="h4" gutterBottom>{t('users.form.title', 'Register User')}</Typography>
                {serverUnavailable && (
                    <Typography color="error" sx={{mb: 0}}>
                        {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                    </Typography>
                )}
            </Paper>
            {/* The rest of the page is disabled if server is unavailable */}
            <Paper sx={{
                p: 2,
                mb: 2,
                opacity: serverUnavailable ? 0.5 : 1,
                pointerEvents: serverUnavailable ? 'none' : 'auto'
            }}>
                <Typography variant="h5" gutterBottom
                            sx={{mb: 2}}>{editingId ? t('users.edit_user', 'Edit Users') : t('users.register_user', 'Register New User')}</Typography>
                <form onSubmit={handleSubmit}>
                    <Box sx={{display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)'}}>
                        <TextField
                            name="principal_id"
                            label={t('users.form.principal_id', 'Principal ID')}
                            value={formData.principal_id}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            disabled={editingId !== null || serverUnavailable}
                        />
                        <FormControl fullWidth margin="normal" disabled={serverUnavailable}>
                            <InputLabel>{t('users.form.login_provider', 'Login Provider')}</InputLabel>
                            <Select
                                name="login_provider"
                                value={formData.login_provider}
                                onChange={handleInputChange}
                                label={t('users.form.login_provider', 'Login Provider')}
                            >
                                <MenuItem value="GOOGLE">Google</MenuItem>
                                <MenuItem value="LOCAL">Local</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            name="first_name"
                            label={<span>{t('users.form.first_name', 'First Name')}<span
                                style={{color: '#d32f2f'}}> *</span></span>}
                            value={formData.first_name}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            error={!!errors.first_name}
                            helperText={!!errors.first_name ? t('users.form.required', 'Required') : ''}
                            disabled={serverUnavailable}
                        />
                        <TextField
                            name="last_name"
                            label={<span>{t('users.form.last_name', 'Last Name')}<span
                                style={{color: '#d32f2f'}}> *</span></span>}
                            value={formData.last_name}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            error={!!errors.last_name}
                            helperText={!!errors.last_name ? t('users.form.required', 'Required') : ''}
                            disabled={serverUnavailable}
                        />
                        <TextField
                            name="email_address"
                            label={<span>{t('users.form.email_address', 'Email Address')}<span
                                style={{color: '#d32f2f'}}> *</span></span>}
                            value={formData.email_address}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            error={!!errors.email_address}
                            helperText={!!errors.email_address ? t('users.form.required', 'Required') : ''}
                            disabled={serverUnavailable}
                        />
                        <FormControl fullWidth margin="normal" disabled={serverUnavailable}>
                            <InputLabel>{t('users.form.scopes', 'Scopes')}</InputLabel>
                            <Select
                                multiple
                                name="scopes"
                                value={formData.scopes}
                                onChange={handleScopesChange}
                                input={<OutlinedInput label={t('users.form.scopes', 'Scopes')}/>}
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
                    </Box>
                    <Box sx={{mt: 2}}>
                        <Button type="submit" variant="contained" sx={{mr: 2}} disabled={serverUnavailable}>
                            {editingId !== null ? t('users.form.update', 'Update User') : t('users.form.add', 'Add User')}
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            sx={{mr: 2}}
                            onClick={() => {
                                setFormData(initialFormState);
                                setEditingId(null);
                                setErrors({});
                                // setDialogOpen(false);
                            }}
                            disabled={serverUnavailable}
                        >
                            {t('users.form.clear', 'CLEAR')}
                        </Button>
                        {editingId !== null && (
                            <Button sx={{mr: 2}} onClick={() => {
                                setFormData(initialFormState);
                                setEditingId(null);
                                setErrors({});
                                // setDialogOpen(false);
                            }} disabled={serverUnavailable}>{t('users.form.cancel', 'Cancel')}</Button>
                        )}
                    </Box>
                </form>
            </Paper>
            {/* Filter section styled like Register Household, but separate from registration form */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2,
                mt: 2,
                opacity: serverUnavailable ? 0.5 : 1,
                pointerEvents: serverUnavailable ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('users.filter.label', 'Filter by: Principal ID, Login Provider, First Name, Last Name, Email Address, Scopes')}
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    size="small"
                    sx={{minWidth: 380, maxWidth: 500}}
                    fullWidth={false}
                    disabled={serverUnavailable}
                />
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setFilterText('')}
                    sx={{height: 40}}
                    disabled={serverUnavailable}
                >
                    {t('users.filter.clear', 'Clear')}
                </Button>
            </Box>
            <Paper
                sx={{p: 2, opacity: serverUnavailable ? 0.5 : 1, pointerEvents: serverUnavailable ? 'none' : 'auto'}}>
                <Typography variant="h6" gutterBottom>{t('users.list.title', 'User List')}</Typography>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {sortableColumns.map((column, index) => (
                                    <TableCell key={index} onClick={() => handleSort(column.key)}
                                               sx={{cursor: 'pointer', fontWeight: 'bold'}}>
                                        {column.label}{sortConfig.key === column.key ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {getFilteredUsers().map(user => (
                                <TableRow key={user.principal_id} style={{
                                    pointerEvents: serverUnavailable ? 'none' : 'auto',
                                    opacity: serverUnavailable ? 0.5 : 1
                                }}>
                                    <TableCell>{user.principal_id}</TableCell>
                                    <TableCell>{user.login_provider}</TableCell>
                                    <TableCell>{user.first_name}</TableCell>
                                    <TableCell>{user.last_name}</TableCell>
                                    <TableCell>{user.email_address}</TableCell>
                                    <TableCell>{Array.isArray(user.scopes) ? user.scopes.join(', ') : ''}</TableCell>
                                    <TableCell>
                                        <IconButton onClick={() => handleEdit(user)}
                                                    disabled={serverUnavailable}><EditIcon/></IconButton>
                                        <IconButton onClick={() => openDeleteDialog(user.principal_id)}
                                                    disabled={serverUnavailable}><DeleteIcon/></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({open: false, id: null})}>
                <DialogTitle>{t('users.delete.title', 'Delete User')}</DialogTitle>
                <DialogContent>{t('users.delete.message', 'Are you sure you want to delete this user?')}</DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({
                        open: false,
                        id: null
                    })}>{t('users.delete.cancel', 'Cancel')}</Button>
                    <Button onClick={handleDelete} color="error">{t('users.delete.delete', 'Delete')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default Users;
