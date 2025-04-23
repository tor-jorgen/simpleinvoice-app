import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Chip,
  OutlinedInput,
  MenuItem
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

const initialFormState = {
  principal_id: '',
  login_provider: 'GOOGLE',
  first_name: '',
  last_name: '',
  email_address: '',
  scopes: [],
};

function Users() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [sortConfig, setSortConfig] = useState({ key: 'principal_id', direction: 'asc' });
  const [filterText, setFilterText] = useState('');

  useEffect(() => {
    fetch(`${API_BASE_URL}/users`)
      .then(async res => {
        if (!res.ok) {
          setUsers([]);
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
        } catch (e) {
          setUsers([]);
        }
      })
      .catch(() => setUsers([]));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleScopesChange = (event) => {
    const { value } = event.target;
    setFormData(prev => ({ ...prev, scopes: typeof value === 'string' ? value.split(',') : value }));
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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to update user');
        saved = await response.json();
        setUsers(users.map(u => u.principal_id === formData.principal_id ? saved : u));
        setEditingId(null);
      } else {
        response = await fetch(`${API_BASE_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to create user');
        saved = await response.json();
        setUsers([...users, saved]);
      }
      setFormData(initialFormState);
      setDialogOpen(false);
      setErrors({});
    } catch (err) {
      alert(editingId !== null ? 'Failed to update user.' : 'Failed to create user.');
    }
  };

  const handleEdit = (user) => {
    setFormData({ ...user });
    setEditingId(user.principal_id);
    setDialogOpen(true);
  };

  const openDeleteDialog = (id) => {
    setDeleteDialog({ open: true, id });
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
    setDeleteDialog({ open: false, id: null });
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
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>Register User</Typography>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <TextField
              name="principal_id"
              label="Principal ID"
              value={formData.principal_id}
              disabled
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="login-provider-label">Login Provider</InputLabel>
              <Select
                labelId="login-provider-label"
                name="login_provider"
                value={formData.login_provider}
                label="Login Provider"
                onChange={handleInputChange}
              >
                <MenuItem value="GOOGLE">GOOGLE</MenuItem>
              </Select>
            </FormControl>
            <TextField
              name="first_name"
              label="First Name"
              value={formData.first_name}
              onChange={handleInputChange}
              error={!!errors.first_name}
              helperText={errors.first_name}
              fullWidth
            />
            <TextField
              name="last_name"
              label="Last Name"
              value={formData.last_name}
              onChange={handleInputChange}
              error={!!errors.last_name}
              helperText={errors.last_name}
              fullWidth
            />
            <TextField
              name="email_address"
              label="Email Address"
              value={formData.email_address}
              onChange={handleInputChange}
              error={!!errors.email_address}
              helperText={errors.email_address}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="scopes-label">Scopes</InputLabel>
              <Select
                labelId="scopes-label"
                name="scopes"
                multiple
                value={formData.scopes}
                onChange={handleScopesChange}
                input={<OutlinedInput label="Scopes" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} />
                    ))}
                  </Box>
                )}
              >
                {/* Scopes can be dynamically loaded or hardcoded */}
                <MenuItem value="read">read</MenuItem>
                <MenuItem value="write">write</MenuItem>
                <MenuItem value="admin">admin</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" color="primary">
              {editingId !== null ? 'Update' : 'Register'}
            </Button>
            <Button variant="outlined" onClick={() => { setFormData(initialFormState); setEditingId(null); setDialogOpen(false); setErrors({}); }}>
              Clear
            </Button>
          </Box>
        </form>
      </Paper>
      {/* Filter section styled like Register Household, but separate from registration form */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, mt: 2 }}>
        <TextField
          label="Filter by: Principal ID, Login Provider, First Name, Last Name, Email Address, Scopes"
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
          size="small"
          sx={{ minWidth: 380, maxWidth: 500 }}
          fullWidth={false}
        />
        <Button
          variant="outlined"
          size="small"
          onClick={() => setFilterText('')}
          sx={{ height: 40 }}
        >
          Clear
        </Button>
      </Box>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>User List</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell onClick={() => handleSort('principal_id')} sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  Principal ID{sortConfig.key === 'principal_id' ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell onClick={() => handleSort('login_provider')} sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  Login Provider{sortConfig.key === 'login_provider' ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell onClick={() => handleSort('first_name')} sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  First Name{sortConfig.key === 'first_name' ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell onClick={() => handleSort('last_name')} sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  Last Name{sortConfig.key === 'last_name' ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell onClick={() => handleSort('email_address')} sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                  Email Address{sortConfig.key === 'email_address' ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell>Scopes</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {getFilteredUsers().map(user => (
                <TableRow key={user.principal_id}>
                  <TableCell>{user.principal_id}</TableCell>
                  <TableCell>{user.login_provider}</TableCell>
                  <TableCell>{user.first_name}</TableCell>
                  <TableCell>{user.last_name}</TableCell>
                  <TableCell>{user.email_address}</TableCell>
                  <TableCell>{Array.isArray(user.scopes) ? user.scopes.join(', ') : ''}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(user)}><EditIcon /></IconButton>
                    <IconButton onClick={() => openDeleteDialog(user.principal_id)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>Are you sure you want to delete this user?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Users;
