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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  FormControlLabel,
  Switch,
  MenuItem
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
  id: null,
  code: '',
  name: '',
  price: '',
  quantity: 1,
  inactive: false,
};

function Products() {
  const [products, setProducts] = useState(() => {
    const savedProducts = localStorage.getItem('products');
    return savedProducts ? JSON.parse(savedProducts) : [];
  });
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [productsLoadError, setProductsLoadError] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [filterText, setFilterText] = useState('');
  const [filterInactive, setFilterInactive] = useState('');
  const navigate = useNavigate();
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  const sortableColumns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price' }
  ];

  function handleSort(column) {
    setSortConfig(prev => {
      if (prev.key === column) {
        return { key: column, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key: column, direction: 'asc' };
    });
  }

  function getSortedProducts() {
    const sorted = [...products];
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
    fetch('http://localhost:8080/products')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data.products)) {
          setProducts(data.products.map(p => ({ ...p, inactive: !!p.inactive, quantity: p.quantity !== undefined ? p.quantity : 1 })));
          setProductsLoadError(false);
        } else {
          setProducts([]);
          setProductsLoadError(true);
        }
      })
      .catch(err => {
        setProducts([]);
        setProductsLoadError(true);
        // Optionally, show an error or fallback to localStorage
        // console.error(err);
      });
  }, []);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'price') {
      // Only allow numbers and decimal point
      const numericValue = value.replace(/[^0-9.]/g, '');
      // Ensure only one decimal point
      const parts = numericValue.split('.');
      const formattedValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : numericValue;
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
    } else if (name === 'quantity') {
      let val = value.replace(/[^0-9]/g, '');
      if (val === '' || parseInt(val, 10) < 1) val = '1';
      setFormData(prev => ({ ...prev, quantity: val }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.code) newErrors.code = 'Required';
    if (!formData.name) newErrors.name = 'Required';
    if (!formData.price) newErrors.price = 'Required';
    if (!formData.quantity) newErrors.quantity = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      code: formData.code,
      name: formData.name,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity, 10) || 1,
      currency: 'EUR',
      inactive: !!formData.inactive,
    };
    try {
      let response, saved;
      if (editingId !== null) {
        // PUT update, use id from formData
        response = await fetch(`http://localhost:8080/products/${formData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
          },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to update product');
        saved = await response.json();
        setProducts(products.map((product) =>
          product.id === formData.id ? {
            ...product,
            id: saved.id,
            code: saved.code,
            name: saved.name,
            price: saved.price.toString(),
            quantity: saved.quantity !== undefined ? saved.quantity : 1,
            inactive: !!saved.inactive,
          } : product
        ));
        setEditingId(null);
      } else {
        // POST create, id is null initially
        response = await fetch('http://localhost:8080/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
          },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to create product');
        saved = await response.json();
        setProducts([...products, {
          id: saved.id,
          code: saved.code,
          name: saved.name,
          price: saved.price.toString(),
          quantity: saved.quantity !== undefined ? saved.quantity : 1,
          inactive: !!saved.inactive,
        }]);
      }
    } catch (err) {
      setErrorDialog({ open: true, message: editingId !== null ? 'Failed to update product.' : 'Failed to create product.' });
    }
    setFormData(initialFormState);
    setErrors({});
  };

  const handleEdit = (product) => {
    setFormData({ ...product, price: product.price.toString(), quantity: product.quantity !== undefined ? product.quantity : 1, inactive: !!product.inactive });
    setEditingId(product.id);
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;
    try {
      const response = await fetch(`http://localhost:8080/products/${deleteDialog.id}`, {
        method: 'DELETE',
        headers: {
          'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
        },
      });
      // Accept 200, 201, 204 as success (empty body is fine)
      if (![200, 201, 204].includes(response.status)) throw new Error('Failed to delete product');
      setProducts(products.filter((product) => product.id !== deleteDialog.id));
    } catch (err) {
      setErrorDialog({ open: true, message: 'Failed to delete product.' });
    }
    setDeleteDialog({ open: false, id: null });
  };

  const openDeleteDialog = (id) => {
    setDeleteDialog({ open: true, id });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, id: null });
  };

  // --- ERROR DIALOG STATE ---
  const [errorDialog, setErrorDialog] = useState({ open: false, message: '' });

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* FORM CONTAINER - make as wide as list */}
      <Paper sx={{ p: 4, maxWidth: 1000, mx: 'auto', mt: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={() => navigate('/')} color="inherit" sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" gutterBottom>{editingId !== null ? 'Edit Product' : 'Register New Product'}</Typography>
        </Box>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <TextField
              name="code"
              label={<span>Product Code<span style={{ color: '#d32f2f' }}> *</span></span>}
              value={formData.code}
              onChange={handleInputChange}
              fullWidth
              error={!!errors.code}
              helperText={!!errors.code ? 'Required' : ''}
            />
            <TextField
              name="name"
              label={<span>Product Name<span style={{ color: '#d32f2f' }}> *</span></span>}
              value={formData.name}
              onChange={handleInputChange}
              fullWidth
              error={!!errors.name}
              helperText={!!errors.name ? 'Required' : ''}
            />
            <TextField
              name="price"
              label={<span>Price<span style={{ color: '#d32f2f' }}> *</span></span>}
              value={formData.price}
              onChange={handleInputChange}
              type="text"
              inputProps={{
                inputMode: 'decimal',
                pattern: '[0-9]*\\.?[0-9]*'
              }}
              fullWidth
              error={!!errors.price}
              helperText={!!errors.price ? 'Required' : ''}
              sx={{ flex: 1 }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                name="quantity"
                label={<span>Quantity<span style={{ color: '#d32f2f' }}> *</span></span>}
                value={formData.quantity}
                onChange={e => {
                  let val = e.target.value.replace(/[^0-9]/g, '');
                  if (val === '' || parseInt(val, 10) < 1) val = '1';
                  setFormData(prev => ({ ...prev, quantity: val }));
                }}
                type="number"
                inputProps={{ min: 1, maxLength: 5 }}
                fullWidth={false}
                sx={{ width: 160 }}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={!!formData.inactive}
                    onChange={e => setFormData(prev => ({ ...prev, inactive: e.target.checked }))}
                    color="primary"
                  />
                }
                label="Inactive"
                sx={{ ml: 2, flexShrink: 0 }}
              />
            </Box>
          </Box>
          <Box sx={{ height: 24 }} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              color="primary"
              type="submit"
              sx={{ mr: 2 }}
            >
              {editingId !== null ? 'Update Product' : 'Add Product'}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => { setFormData(initialFormState); setEditingId(null); setErrors({}); }}
            >
              CLEAR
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
          </Box>
        </form>
      </Paper>

      {/* FILTER BAR FOR PRODUCTS LIST */}
      <Box sx={{ mb: 2, mt: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', maxWidth: 1000, mx: 'auto' }}>
        <TextField
          label="Search by Code or Name"
          variant="outlined"
          size="small"
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
          sx={{ minWidth: 380, maxWidth: 500 }}
        />
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Inactive</InputLabel>
          <Select
            value={filterInactive}
            label="Inactive"
            onChange={e => setFilterInactive(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="false">Active</MenuItem>
            <MenuItem value="true">Inactive</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant="outlined"
          size="small"
          onClick={() => { setFilterText(''); setFilterInactive(''); }}
          sx={{ ml: 1 }}
        >
          Clear Filter
        </Button>
      </Box>
      {/* END FILTER BAR */}
      <TableContainer component={Paper} sx={{ mt: 2, maxWidth: 1000, mx: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              {sortableColumns.map(col => (
                <TableCell
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  sx={{ cursor: 'pointer', fontWeight: 'bold' }}
                >
                  {col.label}
                  {sortConfig.key === col.key ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
              ))}
              <TableCell>Quantity</TableCell>
              <TableCell>Inactive</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {getSortedProducts()
              .filter(product => {
                const text = filterText.toLowerCase();
                const matchesText = product.code.toLowerCase().includes(text) || product.name.toLowerCase().includes(text);
                const matchesInactive =
                  filterInactive === '' ? true :
                  filterInactive === 'true' ? !!product.inactive :
                  !product.inactive;
                return matchesText && matchesInactive;
              })
              .map((product) => (
                <TableRow key={product.id}>
                  <TableCell>{product.code}</TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                  <TableCell>{product.quantity}</TableCell>
                  <TableCell>{product.inactive ? 'Yes' : 'No'}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(product)}><EditIcon /></IconButton>
                    <IconButton onClick={() => openDeleteDialog(product.id)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this product?
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* ERROR DIALOG COMPONENT */}
      <Dialog open={errorDialog.open} onClose={() => setErrorDialog({ open: false, message: '' })}>
        <DialogTitle>Error</DialogTitle>
        <DialogContent>{errorDialog.message}</DialogContent>
        <DialogActions>
          <Button onClick={() => setErrorDialog({ open: false, message: '' })} color="primary" autoFocus>OK</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Products;
