import React, { useState, useEffect, useContext } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Typography,
  Box,
  useTheme,
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  ArrowBack as ArrowBackIcon,
  Brightness4,
  Brightness7 
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ColorModeContext } from '../theme/ThemeContext';

const initialFormState = {
  firstName: '',
  lastName: '',
  address: '',
  zipCode: '',
  city: '',
  email: '',
  phone: '',
};

function Persons() {
  const [persons, setPersons] = useState(() => {
    const savedPersons = localStorage.getItem('persons');
    return savedPersons ? JSON.parse(savedPersons) : [];
  });
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);

  useEffect(() => {
    localStorage.setItem('persons', JSON.stringify(persons));
  }, [persons]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId !== null) {
      setPersons(persons.map((person) =>
        person.id === editingId ? { ...formData, id: editingId } : person
      ));
      setEditingId(null);
    } else {
      setPersons([...persons, { ...formData, id: Date.now() }]);
    }
    setFormData(initialFormState);
  };

  const handleEdit = (person) => {
    setFormData(person);
    setEditingId(person.id);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this person?')) {
      setPersons(persons.filter((person) => person.id !== id));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/')} color="inherit">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Manage Persons</Typography>
        <IconButton onClick={colorMode.toggleColorMode} color="inherit">
          {theme.palette.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
        </IconButton>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          {editingId !== null ? 'Edit Person' : 'Register New Person'}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <TextField
              required
              name="firstName"
              label="First Name"
              value={formData.firstName}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="lastName"
              label="Last Name"
              value={formData.lastName}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="address"
              label="Address"
              value={formData.address}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="zipCode"
              label="Zip Code"
              value={formData.zipCode}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="city"
              label="City"
              value={formData.city}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              required
              name="phone"
              label="Phone"
              value={formData.phone}
              onChange={handleInputChange}
              fullWidth
            />
          </Box>
          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 2, backgroundColor: theme.palette.custom.persons }}
          >
            {editingId !== null ? 'Update Person' : 'Add Person'}
          </Button>
          {editingId !== null && (
            <Button
              sx={{ mt: 2, ml: 2 }}
              onClick={() => {
                setEditingId(null);
                setFormData(initialFormState);
              }}
            >
              Cancel
            </Button>
          )}
        </form>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {persons.map((person) => (
              <TableRow key={person.id}>
                <TableCell>
                  {person.firstName} {person.lastName}
                </TableCell>
                <TableCell>
                  {person.address}, {person.zipCode} {person.city}
                </TableCell>
                <TableCell>
                  {person.email}<br />
                  {person.phone}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(person)} color="primary">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(person.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}

export default Persons;
