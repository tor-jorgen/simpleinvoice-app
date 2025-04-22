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
  productCode: '',
  productName: '',
  price: '',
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
  const navigate = useNavigate();
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);

  useEffect(() => {
    fetch('http://localhost:8080/products')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data.products)) {
          setProducts(data.products);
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
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.productCode) newErrors.productCode = 'Required';
    if (!formData.productName) newErrors.productName = 'Required';
    if (!formData.price) newErrors.price = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingId !== null) {
      setProducts(products.map((product) =>
        product.id === editingId ? { ...formData, id: editingId } : product
      ));
      setEditingId(null);
    } else {
      // Prepare payload for POST
      const payload = {
        product_code: formData.productCode,
        product_name: formData.productName,
        quantity: 0, // or 1 if you want a default, else set as needed
        price: parseFloat(formData.price),
        currency: 'EUR', // or another default, or from a field if present
      };
      try {
        const response = await fetch('http://localhost:8080/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
          },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Failed to create product');
        const saved = await response.json();
        setProducts([...products, {
          id: saved.id,
          productCode: saved.product_code,
          productName: saved.product_name,
          price: saved.price.toString(),
          // Optionally include quantity/currency if you want to display them
        }]);
      } catch (err) {
        alert('Failed to create product.');
      }
    }
    setFormData(initialFormState);
    setErrors({});
  };

  const handleEdit = (product) => {
    setFormData(product);
    setEditingId(product.id);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter((product) => product.id !== id));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/')} color="inherit">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Manage Products</Typography>
        <IconButton onClick={colorMode.toggleColorMode} color="inherit">
          {theme.palette.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
        </IconButton>
      </Box>

      <Paper sx={{ p: 3, mb: 4, opacity: productsLoadError ? 0.5 : 1, pointerEvents: productsLoadError ? 'none' : 'auto' }}>
        {/* Back button should always be enabled */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={() => navigate('/')} color="inherit" sx={{ pointerEvents: 'auto' }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ ml: 2 }}>Manage Products</Typography>
        </Box>
        {productsLoadError && (
          <Typography color="error" sx={{ mb: 2 }}>
            Failed to load products. Please try again later.
          </Typography>
        )}
        <Typography variant="h5" gutterBottom>
          {editingId !== null ? 'Edit Product' : 'Register New Product'}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <TextField
              name="productCode"
              label={<span>Product Code<span style={{ color: '#d32f2f' }}> *</span></span>}
              value={formData.productCode}
              onChange={handleInputChange}
              fullWidth
              error={!!errors.productCode}
              helperText={!!errors.productCode ? 'Required' : ''}
            />
            <TextField
              name="productName"
              label={<span>Product Name<span style={{ color: '#d32f2f' }}> *</span></span>}
              value={formData.productName}
              onChange={handleInputChange}
              fullWidth
              error={!!errors.productName}
              helperText={!!errors.productName ? 'Required' : ''}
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
            />
          </Box>
          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 2, backgroundColor: theme.palette.custom.products }}
          >
            {editingId !== null ? 'Update Product' : 'Add Product'}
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
              <TableCell>Product Code</TableCell>
              <TableCell>Product Name</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.productCode}</TableCell>
                <TableCell>{product.productName}</TableCell>
                <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(product)} color="primary">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(product.id)} color="error">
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

export default Products;
