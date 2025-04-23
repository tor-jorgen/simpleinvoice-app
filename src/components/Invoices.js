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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  ArrowBack as ArrowBackIcon,
  Brightness4,
  Brightness7,
  Add as AddIcon,
  Remove as RemoveIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ColorModeContext } from '../theme/ThemeContext';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { addDays } from 'date-fns';
import { useTranslation } from 'react-i18next';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

const initialProductLine = {
  productId: '',
  quantity: 1,
};

const getInitialDueDate = (generatedTime) => {
  const defaultDueDays = parseInt(localStorage.getItem('defaultDueDays'), 10) || 30;
  return addDays(generatedTime, defaultDueDays);
};

const getNextInvoiceNumber = () => {
  const lastNumber = parseInt(localStorage.getItem('lastInvoiceNumber'), 10) || 0;
  return (lastNumber + 1).toString();
};

const updateLastInvoiceNumber = () => {
  const lastNumber = parseInt(localStorage.getItem('lastInvoiceNumber'), 10) || 0;
  localStorage.setItem('lastInvoiceNumber', (lastNumber + 1).toString());
};

const defaultStatus = 'UNPAID';
const initialFormState = {
  id: '',
  invoiceNo: '',
  generatedTime: new Date(),
  dueDate: getInitialDueDate(new Date()),
  householdId: '',
  status: defaultStatus,
  products: [],
};

function Invoices() {
  const [invoices, setInvoices] = useState(() => {
    const savedInvoices = localStorage.getItem('invoices');
    let loaded = savedInvoices ? JSON.parse(savedInvoices) : [];
    // Normalize: ensure products is always an array
    loaded = loaded.map(inv => ({
      ...inv,
      products: Array.isArray(inv.products) ? inv.products : []
    }));
    return loaded;
  });
  
  const [households, setHouseholds] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL || 'http://localhost:8080'}/households?active_only=true`)
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.households)) {
          setHouseholds(data.households);
        } else {
          setHouseholds([]);
        }
      })
      .catch(() => setHouseholds([]));
  }, []);

  // Fetch products (active only)
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL || 'http://localhost:8080'}/products?active_only=true`)
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      })
      .catch(() => setProducts([]));
  }, []);

  const [formData, setFormData] = useState(() => ({
    ...initialFormState,
    invoiceNo: getNextInvoiceNumber()
  }));
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const colorMode = useContext(ColorModeContext);

  // Add state to track if loading invoices failed
  const [invoicesLoadError, setInvoicesLoadError] = useState(false);

  // Update invoice number when component mounts or when returning to the page
  useEffect(() => {
    if (!editingId) {
      setFormData(prev => ({
        ...prev,
        invoiceNo: getNextInvoiceNumber()
      }));
    }
  }, [editingId]);

  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices));
  }, [invoices]);

  // Add fetch for invoices from backend on mount
  useEffect(() => {
    fetch('http://localhost:8080/invoices')
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.invoices)) {
          setInvoices(data.invoices.map(inv => ({
            id: inv.id,
            invoiceNo: typeof inv.invoice_number !== 'undefined' && inv.invoice_number !== null ? String(inv.invoice_number) : '',
            status: inv.status,
            generatedTime: inv.generated_date && !isNaN(Date.parse(inv.generated_date)) ? new Date(inv.generated_date) : '',
            dueDate: inv.due_date && !isNaN(Date.parse(inv.due_date)) ? new Date(inv.due_date) : '',
            householdId: inv.household?.id ?? '',
            products: Array.isArray(inv.invoice_lines)
              ? inv.invoice_lines.map(line => ({
                  id: line.id,
                  productId: line.product?.id ?? '',
                  quantity: line.quantity,
                  code: line.product?.code ?? '',
                  name: line.product?.name ?? '',
                  price: line.product?.price ?? 0,
                  currency: line.product?.currency ?? '',
                }))
              : []
          })));
          setInvoicesLoadError(false);
        } else {
          setInvoices([]);
          setInvoicesLoadError(true);
        }
      })
      .catch(err => {
        setInvoices([]);
        setInvoicesLoadError(true);
        console.error('Failed to fetch invoices from backend:', err);
      });
  }, []);

  const resetForm = () => {
    setFormData({
      ...initialFormState,
      invoiceNo: getNextInvoiceNumber(),
      generatedTime: new Date(),
      dueDate: getInitialDueDate(new Date())
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (name, value) => {
    if (name === 'generatedTime') {
      setFormData(prev => ({
        ...prev,
        generatedTime: value,
        dueDate: getInitialDueDate(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleProductLineChange = (index, field, value) => {
    const newProducts = [...formData.products];
    newProducts[index] = {
      ...newProducts[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      products: newProducts
    }));
  };

  const addProductLine = () => {
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, { ...initialProductLine }]
    }));
  };

  const removeProductLine = (index) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index)
    }));
  };

  const calculateTotal = (invoice) => {
    return invoice.products.reduce((total, line) => {
      const product = products.find(p => p.id === line.productId);
      return total + (product ? Number(product.price) * line.quantity : 0);
    }, 0);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.householdId) newErrors.householdId = 'Required';
    if (!formData.status) newErrors.status = 'Required';
    if (!formData.dueDate) newErrors.dueDate = 'Required';
    if (!formData.products || formData.products.length === 0) newErrors.products = 'Required';
    formData.products?.forEach((product, idx) => {
      if (!product.productId) newErrors[`product-${idx}-productId`] = 'Required';
      if (!product.quantity) newErrors[`product-${idx}-quantity`] = 'Required';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    const selectedHousehold = households.find(h => h.id === formData.householdId);
    if (!selectedHousehold) {
      console.error('Household not found');
      return;
    }

    const invoiceLines = formData.products.map((line, index) => {
      const product = products.find(p => p.id === line.productId);
      if (!product) return null;
      
      const totalPrice = product.price * line.quantity;
      return {
        id: line.id || null,
        line_number: index + 1,
        product: {
          id: product.id,
          code: product.code || product.code || product.id,
          name: product.name || product.name,
          quantity: product.quantity ?? 0,
          price: product.price,
          currency: product.currency || 'EUR'
        },
        quantity: line.quantity,
        total_price: totalPrice,
        currency: product.currency || 'EUR'
      };
    }).filter(line => line !== null);

    const totalPrice = invoiceLines.reduce((sum, line) => sum + line.total_price, 0);

    const invoiceData = {
      invoice_number: parseInt(formData.invoiceNo),
      status: formData.status,
      generated_date: formData.generatedTime instanceof Date ? formData.generatedTime.toISOString() : formData.generatedTime,
      due_date: formData.dueDate instanceof Date ? formData.dueDate.toISOString() : formData.dueDate,
      finalized_date: formData.finalizedDate ? (formData.finalizedDate instanceof Date ? formData.finalizedDate.toISOString() : formData.finalizedDate) : null,
      household: {
        id: selectedHousehold.id,
        address: selectedHousehold.address,
        zip_code: selectedHousehold.zipCode,
        city: selectedHousehold.city,
        country: selectedHousehold.country,
        persons: selectedHousehold.persons.map(person => ({
          id: person.id,
          first_name: person.firstName,
          last_name: person.lastName,
          email_address: person.email,
          phone_number: person.phone
        }))
      },
      total_price: totalPrice,
      currency: 'EUR',
      invoice_lines: invoiceLines
    };

    try {
      let response;
      if (editingId !== null) {
        // Update existing invoice
        response = await fetch(`${API_BASE_URL}/invoices/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
          },
          body: JSON.stringify(invoiceData)
        });
      } else {
        // Create new invoice
        response = await fetch(`${API_BASE_URL}/invoices`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
          },
          body: JSON.stringify(invoiceData)
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const savedInvoice = await response.json();
      
      // Transform the server response to match our local data structure
      const transformedInvoice = {
        id: savedInvoice.id,
        invoiceNo: typeof savedInvoice.invoice_number !== 'undefined' && savedInvoice.invoice_number !== null ? String(savedInvoice.invoice_number) : '',
        status: savedInvoice.status,
        generatedTime: savedInvoice.generated_date && !isNaN(Date.parse(savedInvoice.generated_date)) ? new Date(savedInvoice.generated_date) : '',
        dueDate: savedInvoice.due_date && !isNaN(Date.parse(savedInvoice.due_date)) ? new Date(savedInvoice.due_date) : '',
        householdId: savedInvoice.household?.id ?? '',
        products: Array.isArray(savedInvoice.invoice_lines)
          ? savedInvoice.invoice_lines.map(line => ({
              id: line.id,
              productId: line.product?.id ?? '',
              quantity: line.quantity,
              code: line.product?.code ?? '',
              name: line.product?.name ?? '',
              price: line.product?.price ?? 0,
              currency: line.product?.currency ?? '',
            }))
          : []
      };

      // Update local state with the transformed invoice data
      if (editingId !== null) {
        setInvoices(invoices.map((inv) =>
          inv.id === editingId ? transformedInvoice : inv
        ));
        setEditingId(null);
      } else {
        setInvoices([...invoices, transformedInvoice]);
        updateLastInvoiceNumber();
      }
      resetForm();
    } catch (error) {
      console.error('Error saving invoice:', error);
      // You might want to show an error message to the user here
    }
  };

  const handleEdit = (invoice) => {
    // Transform the invoice data for editing
    const editData = {
      ...invoice,
      status: invoice.status || defaultStatus,
      generatedTime: new Date(invoice.generatedTime),
      dueDate: new Date(invoice.dueDate),
      products: invoice.products.map(product => ({
        id: product.id, // Preserve the server-generated line ID
        productId: product.productId,
        quantity: product.quantity
      }))
    };
    setFormData(editData);
    setEditingId(invoice.id);
  };

  // --- Invoice Delete Dialog State ---
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  const openDeleteDialog = (id) => {
    setDeleteDialog({ open: true, id });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, id: null });
  };

  const handleDelete = async () => {
    if (!deleteDialog.id) return;
    try {
      const response = await fetch(`${API_BASE_URL}/invoices/${deleteDialog.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
        }
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      setInvoices(invoices.filter((invoice) => invoice.id !== deleteDialog.id));
    } catch (error) {
      console.error('Error deleting invoice:', error);
    }
    closeDeleteDialog();
  };

  const getHouseholdName = (householdId) => {
    const household = households.find(h => h.id === householdId);
    return household ? household.name : 'Unknown';
  };

  const getname = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown';
  };

  // Add sorting state and handler
  const [orderBy, setOrderBy] = useState('invoiceNo');
  const [order, setOrder] = useState('asc');

  const handleSort = (column) => {
    if (orderBy === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setOrderBy(column);
      setOrder('asc');
    }
  };

  const sortedInvoices = [...invoices].sort((a, b) => {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    // Handle household name and status
    if (orderBy === 'householdId') {
      aValue = getHouseholdName(a.householdId);
      bValue = getHouseholdName(b.householdId);
    } else if (orderBy === 'status') {
      aValue = a.status;
      bValue = b.status;
    } else if (orderBy === 'generatedTime' || orderBy === 'dueDate') {
      aValue = new Date(a[orderBy]);
      bValue = new Date(b[orderBy]);
    } else if (orderBy === 'total') {
      aValue = calculateTotal(a);
      bValue = calculateTotal(b);
    } else if (orderBy === 'products') {
      // Sort by number of products, then by first product name
      aValue = a.products.length;
      bValue = b.products.length;
      if (aValue === bValue) {
        const aNames = a.products.map(pl => getname(pl.productId)).join(',');
        const bNames = b.products.map(pl => getname(pl.productId)).join(',');
        if (aNames < bNames) return order === 'asc' ? -1 : 1;
        if (aNames > bNames) return order === 'asc' ? 1 : -1;
        return 0;
      }
    }
    if (aValue < bValue) return order === 'asc' ? -1 : 1;
    if (aValue > bValue) return order === 'asc' ? 1 : -1;
    return 0;
  });

  // --- FILTER STATE ---
  const [filterText, setFilterText] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  // Year filter for Due Date
  const allYears = Array.from(new Set(sortedInvoices.map(inv => new Date(inv.dueDate).getFullYear()))).sort((a, b) => b - a);
  const [filterYear, setFilterYear] = useState('');

  const filteredInvoices = sortedInvoices.filter(inv => {
    const invoiceNoMatch = inv.invoiceNo.toLowerCase().includes(filterText.toLowerCase());
    const householdName = getHouseholdName(inv.householdId);
    const householdMatch = householdName.toLowerCase().includes(filterText.toLowerCase());
    const statusMatch = filterStatus ? inv.status === filterStatus : true;
    const yearMatch = filterYear ? new Date(inv.dueDate).getFullYear().toString() === filterYear : true;
    return (invoiceNoMatch || householdMatch) && statusMatch && yearMatch;
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ p: 3, mb: 4, opacity: invoicesLoadError ? 0.5 : 1, pointerEvents: invoicesLoadError ? 'none' : 'auto' }}>
          {/* Back button should always be enabled */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <IconButton onClick={() => navigate(-1)} color="primary" sx={{ pointerEvents: 'auto' }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h4" sx={{ ml: 2 }}>{t('invoices.title')}</Typography>
          </Box>
          {invoicesLoadError && (
            <Typography color="error" sx={{ mb: 2 }}>
              Failed to load invoices. Please try again later.
            </Typography>
          )}
          <Typography variant="h5" gutterBottom>
            {editingId !== null ? t('invoices.editInvoice') : t('invoices.newInvoice')}
          </Typography>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  name="invoiceNo"
                  label={<span>Invoice No<span style={{ color: '#d32f2f' }}> *</span></span>}
                  value={formData.invoiceNo}
                  onChange={handleInputChange}
                  fullWidth
                  margin="normal"
                  disabled
                  InputLabelProps={{ required: false }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal" sx={{ minWidth: 300 }} error={!!errors.householdId}>
                  <InputLabel>
                    <span>Household<span style={{ color: '#d32f2f' }}> *</span></span>
                  </InputLabel>
                  <Select
                    name="householdId"
                    value={formData.householdId}
                    onChange={handleInputChange}
                    label="Household"
                    sx={{ '& .MuiSelect-select': { minWidth: '300px', whiteSpace: 'normal' } }}
                  >
                    {households.map((household) => (
                      <MenuItem key={household.id} value={household.id}>
                        {household.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {!!errors.householdId && <Typography variant="caption" sx={{ color: '#d32f2f' }}>Required</Typography>}
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal" sx={{ minWidth: 240, maxWidth: 400 }} error={!!errors.status}>
                  <InputLabel>
                    <span>Status<span style={{ color: '#d32f2f' }}> *</span></span>
                  </InputLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    label="Status"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="UNPAID">UNPAID</MenuItem>
                    <MenuItem value="PAID">PAID</MenuItem>
                    <MenuItem value="REPLACED">REPLACED</MenuItem>
                    <MenuItem value="CANCELLED">CANCELLED</MenuItem>
                  </Select>
                  {!!errors.status && <Typography variant="caption" sx={{ color: '#d32f2f' }}>Required</Typography>}
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <DateTimePicker
                  label={<span>Generated Time</span>}
                  value={formData.generatedTime}
                  onChange={(newValue) => handleDateChange('generatedTime', newValue)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: 'normal',
                      InputProps: {
                        readOnly: true,
                        disabled: true,
                        endAdornment: null, // Remove calendar icon
                        sx: { '& .MuiInputAdornment-root': { display: 'none' } }
                      }
                    },
                    openPickerButton: false
                  }}
                  slots={{ openPickerIcon: () => null }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DatePicker
                  label={<span>Due Date<span style={{ color: '#d32f2f' }}> *</span></span>}
                  value={formData.dueDate}
                  onChange={(newValue) => handleDateChange('dueDate', newValue)}
                  slotProps={{ textField: {
                    fullWidth: true,
                    margin: 'normal',
                    error: !!errors.dueDate,
                    helperText: !!errors.dueDate ? 'Required' : ''
                  }}}
                />
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
              Products<span style={{ color: '#d32f2f' }}> *</span>
            </Typography>
            {formData.products.length === 0 && (
              <Typography variant="caption" sx={{ color: '#d32f2f', mb: 2, display: 'block' }}>
                Required
              </Typography>
            )}
            {formData.products.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  color="primary"
                  onClick={addProductLine}
                  sx={{ mb: 2 }}
                >
                  ADD PRODUCT
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  sx={{ mb: 2 }}
                  onClick={() => setFormData(prev => ({ ...prev, products: [{ ...initialProductLine }] }))}
                >
                  CLEAR
                </Button>
              </Box>
            ) : (
              <>
                {formData.products.map((product, index) => {
                  const selectedProduct = products.find(p => p.id === product.productId);
                  const totalPrice = selectedProduct ? Number(selectedProduct.price) * (product.quantity || 0) : 0;
                  return (
                    <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                      <FormControl sx={{ flexGrow: 1 }} error={!!errors[`product-${index}-productId`]}> 
                        <InputLabel>
                          Product<span style={{ color: '#d32f2f' }}> *</span>
                        </InputLabel>
                        <Select
                          value={product.productId}
                          onChange={(e) => handleProductLineChange(index, 'productId', e.target.value)}
                          label="Product"
                        >
                          {products.map((p) => (
                            <MenuItem key={p.id} value={p.id}>
                              {p.name} ({t('currency.symbol')}{Number(p.price).toFixed(2)})
                            </MenuItem>
                          ))}
                        </Select>
                        {!!errors[`product-${index}-productId`] && <Typography variant="caption" sx={{ color: '#d32f2f' }}>Required</Typography>}
                      </FormControl>
                      <TextField
                        name="quantity"
                        label={<span>Quantity<span style={{ color: '#d32f2f' }}> *</span></span>}
                        value={product.quantity}
                        onChange={e => handleProductLineChange(index, 'quantity', e.target.value.replace(/[^0-9]/g, ''))}
                        type="number"
                        sx={{ width: 100 }}
                        error={!!errors[`product-${index}-quantity`]}
                        helperText={!!errors[`product-${index}-quantity`] ? 'Required' : ''}
                      />
                      <TextField
                        label={t('Total Price')}
                        value={totalPrice.toFixed(2)}
                        InputProps={{ readOnly: true, disabled: true }}
                        sx={{ width: 120 }}
                      />
                      <IconButton
                        onClick={() => removeProductLine(index)}
                        color="error"
                        sx={{ ml: 1 }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  );
                })}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    color="primary"
                    onClick={addProductLine}
                    sx={{ mb: 2 }}
                  >
                    ADD PRODUCT
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    sx={{ mb: 2 }}
                    onClick={() => setFormData(prev => ({ ...prev, products: [{ ...initialProductLine }] }))}
                  >
                    CLEAR
                  </Button>
                </Box>
              </>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', mt: 2, mb: 2 }}>
              {/* Spacer for Product select */}
              <Box sx={{ flexBasis: '0', flexGrow: 1 }} />
              {/* Spacer for Quantity field */}
              <Box sx={{ width: 100 }} />
              {/* Total Price field, aligned with invoice line */}
              <TextField
                label="Total Price"
                value={t('currency.symbol') + (formData.products.reduce((sum, line) => {
                  const product = products.find(p => p.id === line.productId);
                  return sum + (product ? Number(product.price) * (line.quantity || 0) : 0);
                }, 0)).toFixed(2)}
                InputProps={{ readOnly: true, disabled: true }}
                sx={{ width: 120 }}
              />
              {/* Spacer for Delete button */}
              <Box sx={{ width: 40 }} />
            </Box>
            <Box sx={{ mt: 4 }}>
              <Button
                type="submit"
                variant="contained"
                sx={{ backgroundColor: theme.palette.custom.invoices }}
              >
                {editingId !== null ? t('invoices.updateInvoice') : t('invoices.addInvoice')}
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                sx={{ ml: 2 }}
                onClick={() => { resetForm(); setEditingId(null); setErrors({}); }}
              >
                CLEAR
              </Button>
              {editingId !== null && (
                <Button
                  sx={{ ml: 2 }}
                  onClick={() => {
                    setEditingId(null);
                    resetForm();
                  }}
                >
                  {t('buttons.cancel')}
                </Button>
              )}
            </Box>
          </form>
        </Paper>

        {/* FILTER BAR */}
        <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            label="Search by Invoice No or Household"
            variant="outlined"
            size="small"
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            sx={{ minWidth: 380, maxWidth: 500 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filterStatus}
              label="Status"
              onChange={e => setFilterStatus(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="UNPAID">UNPAID</MenuItem>
              <MenuItem value="PAID">PAID</MenuItem>
              <MenuItem value="REPLACED">REPLACED</MenuItem>
              <MenuItem value="CANCELLED">CANCELLED</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Due Year</InputLabel>
            <Select
              value={filterYear}
              label="Due Year"
              onChange={e => setFilterYear(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {allYears.map(year => (
                <MenuItem key={year} value={year.toString()}>{year}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setFilterText('');
              setFilterStatus('');
              setFilterYear('');
            }}
            sx={{ ml: 1 }}
          >
            Clear Filters
          </Button>
        </Box>
        {/* END FILTER BAR */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell align="right" sx={{ minWidth: 100, cursor: 'pointer' }} onClick={() => handleSort('invoiceNo')}>
                  {t('invoices.invoiceNo')}{orderBy === 'invoiceNo' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('householdId')}>
                  Household{orderBy === 'householdId' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('status')}>
                  Status{orderBy === 'status' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('generatedTime')}>
                  {t('invoices.generatedTime')}{orderBy === 'generatedTime' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('dueDate')}>
                  {t('invoices.dueDate')}{orderBy === 'dueDate' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell sx={{ cursor: 'pointer' }} onClick={() => handleSort('products')}>
                  {t('invoices.products')}{orderBy === 'products' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell align="right" sx={{ cursor: 'pointer' }} onClick={() => handleSort('total')}>
                  {t('invoices.total')}{orderBy === 'total' ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
                <TableCell>{t('invoices.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell align="right">{invoice.invoiceNo}</TableCell>
                  <TableCell>{getHouseholdName(invoice.householdId)}</TableCell>
                  <TableCell>{invoice.status}</TableCell>
                  <TableCell>{new Date(invoice.generatedTime).toLocaleString()}</TableCell>
                  <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {invoice.products.map((product, index) => (
                      <div key={index}>
                        {getname(product.productId)} x {product.quantity}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell align="right">{t('currency.symbol')}{calculateTotal(invoice).toFixed(2)}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(invoice)} color="primary" disabled={invoice.status !== 'UNPAID'}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => openDeleteDialog(invoice.id)} color="error" disabled={invoice.status !== 'UNPAID'}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
      <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this invoice?
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} color="primary">Cancel</Button>
          <Button onClick={handleDelete} color="error" autoFocus>Delete</Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}

export default Invoices;
