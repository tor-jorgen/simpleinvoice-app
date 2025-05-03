import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useTheme,
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    DockRounded,
    DockSharp,
    Edit as EditIcon,
    EditDocument, EditNote
} from '@mui/icons-material';
import {useLocation, useParams} from 'react-router-dom';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {DateTimePicker} from '@mui/x-date-pickers/DateTimePicker';
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
import {addDays} from 'date-fns';
import {useTranslation} from 'react-i18next';
import SearchableSelect from './SearchableSelect';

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
    // Try to get from Settings (localStorage), fallback to 0
    const lastNumber = parseInt(localStorage.getItem('last_invoice_number'), 10) || 0;
    return (lastNumber + 1).toString();
};

const updateLastInvoiceNumber = () => {
    const lastNumber = parseInt(localStorage.getItem('last_invoice_number'), 10) || 0;
    localStorage.setItem('last_invoice_number', (lastNumber + 1).toString());
};

const defaultStatus = 'CREATED';
const initialFormState = {
    id: '',
    invoice_number: '',
    generatedTime: new Date(),
    dueDate: getInitialDueDate(new Date()),
    householdId: '',
    status: defaultStatus,
    invoice_file_path: '',
    products: [],
};

function Invoices() {
    const {id} = useParams();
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
    }));
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const theme = useTheme();
    const {t} = useTranslation();
    const [selectedItems, setSelectedItems] = useState([]);

    // Add state to track if loading invoices failed
    const [invoicesLoadError, setInvoicesLoadError] = useState(false);

    // Update invoice number when component mounts or when returning to the page
    useEffect(() => {
        if (!editingId) {
            setFormData(prev => ({
                ...prev,
            }));
        }
    }, [editingId]);

    useEffect(() => {
        localStorage.setItem('invoices', JSON.stringify(invoices));
    }, [invoices]);

    const location = useLocation();
    const invoiceIds = location.state?.ids || [];
    if (invoiceIds.length > 0) {
        if (!selectedItems || selectedItems.length === 0) {
            setSelectedItems(invoiceIds)
        }
    }

    // Add a reusable fetchInvoicesFromBackend function
    const fetchInvoicesFromBackend = () => {
        let queryParam = '';
        if (selectedItems.length > 0) {
            queryParam = `?ids=${selectedItems.join(', ')}`;
        }

        fetch(`${API_BASE_URL || 'http://localhost:8080'}/invoices${queryParam}`)
            .then(res => res.json())
            .then(data => {
                if (data && Array.isArray(data.invoices)) {
                    setInvoices(data.invoices.map(inv => ({
                        id: inv.id,
                        invoice_number: inv.invoice_number !== undefined && inv.invoice_number !== null ? String(inv.invoice_number) : '',
                        status: inv.status,
                        generatedTime: inv.generated_date && !isNaN(Date.parse(inv.generated_date)) ? new Date(inv.generated_date) : '',
                        dueDate: inv.due_date && !isNaN(Date.parse(inv.due_date)) ? new Date(inv.due_date) : '',
                        householdId: inv.household?.id ?? '',
                        invoice_file_path: inv.invoice_file_path,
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
    };

    // Replace the useEffect for fetching invoices on mount to use this function
    useEffect(() => {
        fetchInvoicesFromBackend();
    }, []);

    useEffect(() => {
        if (id && invoices.length > 0) {
            const invoiceToEdit = invoices.find(inv => String(inv.id) === String(id));
            if (invoiceToEdit) {
                setEditingId(invoiceToEdit.id);
                setFormData({
                    ...formData,
                    ...invoiceToEdit,
                    householdId: invoiceToEdit.household?.id || invoiceToEdit.householdId || '',
                    products: Array.isArray(invoiceToEdit.products) ? invoiceToEdit.products : [],
                    dueDate: invoiceToEdit.due_date || invoiceToEdit.dueDate || new Date(),
                    generatedTime: invoiceToEdit.generated_date || invoiceToEdit.generatedTime || new Date(),
                });
            }
        }
    }, [id, invoices]);

    // Automatically clear old invoices from localStorage on component mount
    useEffect(() => {
        localStorage.removeItem('invoices');
    }, []);

    // --- FOCUS MANAGEMENT FOR HOUSEHOLD FIELD ---
    const householdInputRef = useRef(null);
    const [shouldFocusHousehold, setShouldFocusHousehold] = useState(false);

    const focusHousehold = () => {
        if (householdInputRef.current) {
            householdInputRef.current.focus();
        }
    };

    // Focus when shouldFocusHousehold is true and input is present (also on formData.householdId and formData.invoice_number change)
    useEffect(() => {
        if (shouldFocusHousehold && householdInputRef.current) {
            focusHousehold();
            setShouldFocusHousehold(false);
        }
    }, [shouldFocusHousehold, householdInputRef.current, formData.householdId, formData.invoice_number]);

    // --- FOCUS MANAGEMENT FOR PRODUCT FIELD ---
    const productInputRefs = useRef([]); // Array of refs for each product line
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    const focusProduct = (idx) => {
        const ref = productInputRefs.current[idx];
        if (ref) ref.focus();
    };

    useEffect(() => {
        if (shouldFocusProduct && productInputRefs.current.length > 0) {
            // Focus the last product line's input
            focusProduct(productInputRefs.current.length - 1);
            setShouldFocusProduct(false);
        }
    }, [shouldFocusProduct, formData.products.length]);

    const resetForm = () => {
        setFormData({
            ...initialFormState,
            generatedTime: new Date(),
            dueDate: getInitialDueDate(new Date())
        });
        setShouldFocusHousehold(true);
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
        setShouldFocusHousehold(true);
    };

    // Focus after delete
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
            await fetchInvoicesFromBackend();
        } catch (error) {
            console.error('Error deleting invoice:', error);
        }
        closeDeleteDialog();
        resetForm(); // Clear the form after delete
        setShouldFocusHousehold(true);
    };

    useEffect(() => {
        setShouldFocusHousehold(true);
    }, []);

    const handleInputChange = (e) => {
        const {name, value} = e.target;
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

    const handleProductChange = (idx, val) => {
        handleProductLineChange(idx, 'productId', val);
    };

    const addProductLine = () => {
        setFormData(prev => ({
            ...prev,
            products: [...prev.products, {...initialProductLine}]
        }));
        setShouldFocusProduct(true);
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
            invoice_number: formData.invoice_number,
            status: formData.status,
            generated_date: formData.generatedTime instanceof Date ? formData.generatedTime.toISOString() : formData.generatedTime,
            due_date: formData.dueDate instanceof Date ? formData.dueDate.toISOString() : formData.dueDate,
            finalized_date: formData.finalizedDate ? (formData.finalizedDate instanceof Date ? formData.finalizedDate.toISOString() : formData.finalizedDate) : null,
            household: {
                id: selectedHousehold.id,
                address: selectedHousehold.address,
                zip_code: selectedHousehold.zip_code,
                city: selectedHousehold.city,
                country: selectedHousehold.country,
                persons: selectedHousehold.persons.map(person => ({
                    id: person.id,
                    first_name: person.first_name,
                    last_name: person.last_name,
                    email_address: person.email,
                    phone_number: person.phone
                }))
            },
            total_price: totalPrice,
            currency: 'EUR',
            invoice_lines: invoiceLines
        };

        // Prepare invoiceData for PUT/POST (do NOT include invoice_number)
        const {invoice_number, ...invoiceDataWithoutNumber} = invoiceData;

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
                    body: JSON.stringify(invoiceDataWithoutNumber)
                });
            } else {
                // Create new invoice
                response = await fetch(`${API_BASE_URL}/invoices`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                    },
                    body: JSON.stringify(invoiceDataWithoutNumber)
                });
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const savedInvoice = await response.json();

            // Update last_invoice_number in localStorage if present in response
            if (savedInvoice && savedInvoice.invoice_number) {
                localStorage.setItem('last_invoice_number', savedInvoice.invoice_number.toString());
            }

            if (invoiceIds.length > 0 && savedInvoice) {
                // The invoices to show were restricted initially
                selectedItems.push(savedInvoice.id)
            }

            // Fetch invoices from backend to update local state
            await fetchInvoicesFromBackend();
            resetForm();
        } catch (error) {
            console.error('Error saving invoice:', error);
            setErrorDialog({
                open: true,
                message: t('invoices.form.save_error', 'Failed to save invoice. Please try again.')
            });
        }
    };

    const getHouseholdName = (householdId) => {
        const household = households.find(h => h.id === householdId);
        return household ? household.name : 'Unknown';
    };

    const getname = (productId) => {
        const product = products.find(p => p.id === productId);
        return product ? product.name : 'Unknown';
    };

    // --- Column ordering state and logic ---
    const [columnOrder, setColumnOrder] = useState([
        'invoice_number',
        'householdId',
        'status',
        'generatedTime',
        'dueDate',
        'products',
        'quantity',
        'inactive',
        'total',
        'actions',
    ]);

    const sortableColumns = [
        {key: 'invoice_number', label: t('invoices.table.invoice_no', 'Invoice #')},
        {key: 'householdId', label: t('invoices.table.household', 'Household')},
        {key: 'status', label: t('invoices.table.status', 'Status')},
        {key: 'generatedTime', label: t('invoices.table.generated', 'Generated')},
        {key: 'dueDate', label: t('invoices.table.due', 'Due Date')},
        {key: 'products', label: t('invoices.table.products', 'Products')},
        {key: 'quantity', label: t('invoices.table.quantity', 'Quantity')},
        {key: 'inactive', label: t('invoices.table.inactive', 'Inactive')},
        {key: 'total', label: t('invoices.table.total', 'Total')},
        {key: 'actions', label: t('invoices.table.actions', 'Actions')},
    ];

    const orderedColumns = columnOrder.map(key => sortableColumns.find(col => col.key === key)).filter(Boolean);

    // --- Default ordering by invoice_number ---
    const [orderBy, setOrderBy] = useState('invoice_number');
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
        } else if (orderBy === 'quantity') {
            aValue = a.products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
            bValue = b.products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
        } else if (orderBy === 'invoice_number') {
            aValue = parseInt(a.invoice_number, 10);
            bValue = parseInt(b.invoice_number, 10);
            if (isNaN(aValue)) aValue = -Infinity;
            if (isNaN(bValue)) bValue = -Infinity;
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
        const invoiceNoMatch = (inv.invoice_number || '').toString().toLowerCase().includes(filterText.toLowerCase());
        const householdName = getHouseholdName(inv.householdId);
        const householdMatch = householdName.toLowerCase().includes(filterText.toLowerCase());
        const statusMatch = filterStatus ? inv.status === filterStatus : true;
        const yearMatch = filterYear ? new Date(inv.dueDate).getFullYear().toString() === filterYear : true;
        return (invoiceNoMatch || householdMatch) && statusMatch && yearMatch;
    });

    // --- ERROR DIALOG STATE ---
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});

    // --- Invoice Delete Dialog State ---
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});

    const openDeleteDialog = (id) => {
        setDeleteDialog({open: true, id});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog({open: false, id: null});
    };

    // Document dialog
    const [pdfDocument, setPdfDocument] = useState(null);
    const [pdfDialog, setPdfDialog] = useState({open: false});
    const fetchInvoiceDocument = async (id) => {
        if (!id) return;

        try {
            const response = await fetch(`${API_BASE_URL || 'http://localhost:8080'}/invoices/${id}/document`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/pdf'
                }
            });

            if (!response.ok) {
                setErrorDialog({open: true, message: "Failed to fetch document"});
            }

            const blob = await response.blob();
            const pdfUrl = URL.createObjectURL(blob);
            setPdfDocument(pdfUrl);
            setPdfDialog({open: true});
        } catch (error) {
            setErrorDialog({open: true, message: "Failed to fetch document"});
            console.error('Error fetching invoice document:', error);
        }
    };

    const closeDocumentDialog = () => {
        if (pdfDocument) {
            URL.revokeObjectURL(pdfDocument);
        }
        setPdfDocument(null);
        setPdfDialog({open: true});
    };

    // --- SETTINGS FETCH ON PAGE OPEN ---
    useEffect(() => {
        async function fetchSettings() {
            try {
                const res = await fetch(`${API_BASE_URL || 'http://localhost:8080'}/settings`);
                const data = await res.json();
                if (data && (data.last_invoice_number || (data.settings && data.settings.last_invoice_number))) {
                    const last = data.last_invoice_number || (data.settings && data.settings.last_invoice_number) || 0;
                    localStorage.setItem('last_invoice_number', last.toString());
                }
                if (data && (data.default_due_days || (data.settings && data.settings.default_due_days))) {
                    const due = data.default_due_days || (data.settings && data.settings.default_due_days) || 30;
                    localStorage.setItem('defaultDueDays', due.toString());
                }
            } catch (err) {
                console.error('Error fetching settings:', err);
            }
        }

        fetchSettings();
    }, []);

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
                <Box sx={{minWidth: 1200, mx: 'auto', mt: 4, mb: 2}}>
                    <Paper sx={{p: 3}}>
                        <Typography variant="h4"
                                    sx={{ml: 0, mb: 2}}>
                            {invoiceIds ? t('manage_generated', 'Manage Generated Invoices') : t('invoices.title', 'Register Invoices')}
                        </Typography>
                        {invoicesLoadError && (
                            <Typography color="error" sx={{mb: 0}}>
                                {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                            </Typography>
                        )}
                    </Paper>
                </Box>
                <Paper sx={{
                    p: 3,
                    mb: 4,
                    minWidth: 1200,
                    opacity: invoicesLoadError ? 0.5 : 1,
                    pointerEvents: invoicesLoadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                        {editingId !== null ? t('invoices.edit_invoice') : t('invoices.new_invoice')}
                    </Typography>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="invoice_number"
                                    label={t('invoices.form.invoice_no')}
                                    value={formData.invoice_number}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                    disabled
                                    InputLabelProps={{required: false}}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth margin="normal" sx={{minWidth: 300}} error={!!errors.householdId}
                                             disabled={invoicesLoadError}>
                                    <SearchableSelect
                                        options={households.map(h => ({label: h.name, value: h.id}))}
                                        value={formData.householdId}
                                        onChange={val => handleInputChange({target: {name: 'householdId', value: val}})}
                                        label={t('invoices.form.household')}
                                        disabled={invoicesLoadError}
                                        error={!!errors.householdId}
                                        helperText={errors.householdId}
                                        name="householdId"
                                        // Attach input ref via prop expected by SearchableSelect
                                        inputRef={node => {
                                            // node is the input element from TextField inside Autocomplete
                                            householdInputRef.current = node;
                                        }}
                                    />
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth margin="normal" sx={{minWidth: 240, maxWidth: 400}}
                                             error={!!errors.status} disabled={invoicesLoadError}>
                                    <InputLabel required>{t('invoices.form.status')}</InputLabel>
                                    <Select
                                        name="status"
                                        value={formData.status}
                                        label={t('invoices.form.status')}
                                        onChange={handleInputChange}
                                    >
                                        <MenuItem value="CREATED">{t('invoice.status.unpaid', 'Created')}</MenuItem>
                                        <MenuItem
                                            value="DELIVERED">{t('invoice.status.delivered', 'Delivered')}</MenuItem>
                                        <MenuItem value="PAID">{t('invoice.status.paid', 'Paid')}</MenuItem>
                                        <MenuItem value="REPLACED">{t('invoice.status.replaced', 'Replaced')}</MenuItem>
                                        <MenuItem
                                            value="CANCELLED">{t('invoice.status.cancelled', 'Cancelled')}</MenuItem>
                                    </Select>
                                    {!!errors.status && <Typography variant="caption"
                                                                    sx={{color: '#d32f2f'}}>{t('invoices.form.required')}</Typography>}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <DateTimePicker
                                    label={t('invoices.form.date')}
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
                                                sx: {'& .MuiInputAdornment-root': {display: 'none'}}
                                            }
                                        },
                                        openPickerButton: false
                                    }}
                                    slots={{openPickerIcon: () => null}}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <DatePicker
                                    label={t('invoices.form.due_date')}
                                    value={formData.dueDate}
                                    onChange={(newValue) => handleDateChange('dueDate', newValue)}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'normal',
                                            error: !!errors.dueDate,
                                            helperText: !!errors.dueDate ? t('invoices.form.required') : '',
                                            disabled: invoicesLoadError
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>

                        <Typography variant="h6" sx={{mt: 3, mb: 2}}>
                            {t('invoices.form.products')}<span style={{color: '#d32f2f'}}> *</span>
                        </Typography>
                        {errors.products && formData.products.length === 0 && (
                            <Typography variant="caption" sx={{color: '#d32f2f', mb: 2, display: 'block'}}>
                                {t('invoices.form.required')}
                            </Typography>
                        )}
                        {formData.products.length === 0 ? (
                            <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                                <Button
                                    variant="outlined"
                                    startIcon={<AddIcon/>}
                                    color="primary"
                                    onClick={addProductLine}
                                    sx={{mb: 2}}
                                    disabled={invoicesLoadError}
                                >
                                    {t('invoices.form.add_product')}
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    sx={{mb: 2}}
                                    onClick={() => {
                                        setFormData(prev => ({
                                            ...prev,
                                            products: [{...initialProductLine}]
                                        }));
                                        setShouldFocusProduct(true);
                                    }}
                                    disabled={true}
                                >
                                    {t('invoices.form.clear')}
                                </Button>
                            </Box>
                        ) : (
                            <>
                                {formData.products.map((product, index) => {
                                    const selectedProduct = products.find(p => p.id === product.productId);
                                    const totalPrice = selectedProduct ? Number(selectedProduct.price) * (product.quantity || 0) : 0;
                                    return (
                                        <Box key={index} sx={{
                                            display: 'flex',
                                            gap: 2,
                                            mb: 2,
                                            alignItems: 'center',
                                            opacity: invoicesLoadError ? 0.5 : 1,
                                            pointerEvents: invoicesLoadError ? 'none' : 'auto'
                                        }}>
                                            <FormControl sx={{flexGrow: 1}}
                                                         error={!!errors[`product-${index}-productId`]}
                                                         disabled={invoicesLoadError}>
                                                <SearchableSelect
                                                    options={products.map(p => ({label: p.name, value: p.id}))}
                                                    value={product.productId}
                                                    onChange={val => handleProductChange(index, val)}
                                                    label={t('products.form.name')}
                                                    disabled={invoicesLoadError}
                                                    error={!!errors[`product-${index}-productId`]}
                                                    helperText={errors[`product-${index}-productId`]}
                                                    name={`product-${index}-productId`}
                                                    inputRef={node => {
                                                        productInputRefs.current[index] = node;
                                                    }}
                                                />
                                            </FormControl>
                                            <TextField
                                                name="quantity"
                                                label={t('products.form.quantity') + ' *'}
                                                value={product.quantity}
                                                onChange={e => handleProductLineChange(index, 'quantity', e.target.value.replace(/[^0-9]/g, ''))}
                                                type="number"
                                                sx={{width: 100}}
                                                error={!!errors[`product-${index}-quantity`]}
                                                helperText={!!errors[`product-${index}-quantity`] ? t('invoices.form.required') : ''}
                                                disabled={invoicesLoadError}
                                            />
                                            <TextField
                                                label={t('invoices.form.total_price', 'Total Price')}
                                                value={totalPrice.toFixed(2)}
                                                InputProps={{readOnly: true, disabled: true}}
                                                sx={{width: 120}}
                                            />
                                            <IconButton
                                                onClick={() => removeProductLine(index)}
                                                color="error"
                                                sx={{ml: 1}}
                                                disabled={invoicesLoadError}
                                            >
                                                <DeleteIcon/>
                                            </IconButton>
                                        </Box>
                                    );
                                })}
                                <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<AddIcon/>}
                                        color="primary"
                                        onClick={addProductLine}
                                        sx={{mb: 2}}
                                        disabled={invoicesLoadError}
                                    >
                                        {t('invoices.form.add_product')}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        sx={{mb: 2}}
                                        onClick={() => {
                                            setFormData(prev => ({
                                                ...prev,
                                                products: prev.products.length === 0 ? [] : [
                                                    ...prev.products.slice(0, -1),
                                                    {...initialProductLine}
                                                ]
                                            }));
                                            setShouldFocusProduct(true);
                                        }}
                                        disabled={invoicesLoadError || formData.products.length === 0}
                                    >
                                        {t('invoices.form.clear')}
                                    </Button>
                                </Box>
                            </>
                        )}
                        <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', mt: 2, mb: 2}}>
                            {/* Spacer for Product select */}
                            <Box sx={{flexBasis: '0', flexGrow: 1}}/>
                            {/* Spacer for Quantity field */}
                            <Box sx={{width: 100}}/>
                            {/* Total Price field, aligned with invoice line */}
                            <TextField
                                label={t('invoices.form.total_price', 'Total Price')}
                                value={(formData.products.reduce((sum, line) => {
                                    const product = products.find(p => p.id === line.productId);
                                    return sum + (product ? Number(product.price) * (line.quantity || 0) : 0);
                                }, 0)).toFixed(2)}
                                InputProps={{readOnly: true, disabled: true}}
                                sx={{width: 120}}
                            />
                            {/* Spacer for Delete button */}
                            <Box sx={{width: 40}}/>
                        </Box>
                        <Box sx={{mt: 4}}>
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{backgroundColor: theme.palette.custom.invoices}}
                                disabled={invoicesLoadError}
                            >
                                {editingId !== null ? t('invoices.edit_invoice_button') : t('invoices.add_invoice')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                sx={{ml: 2}}
                                onClick={() => {
                                    resetForm();
                                    setEditingId(null);
                                    setErrors({});
                                    setShouldFocusHousehold(true);
                                }}
                                disabled={invoicesLoadError}
                            >
                                {t('invoices.form.clear')}
                            </Button>
                        </Box>
                    </form>
                </Paper>

                {/* FILTER BAR */}
                <Box sx={{
                    mb: 2,
                    display: 'flex',
                    gap: 2,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    opacity: invoicesLoadError ? 0.5 : 1,
                    pointerEvents: invoicesLoadError ? 'none' : 'auto'
                }}>
                    <TextField
                        label={t('invoices.filter.search')}
                        variant="outlined"
                        size="small"
                        value={filterText}
                        onChange={e => setFilterText(e.target.value)}
                        sx={{minWidth: 380, maxWidth: 500}}
                        disabled={invoicesLoadError}
                    />
                    <FormControl size="small" sx={{minWidth: 120}} disabled={invoicesLoadError}>
                        <InputLabel>{t('invoices.filter.status')}</InputLabel>
                        <Select
                            value={filterStatus}
                            label={t('invoices.filter.status')}
                            onChange={e => setFilterStatus(e.target.value)}
                        >
                            <MenuItem value="">{t('invoices.filter.all')}</MenuItem>
                            <MenuItem value="CREATED">{t('invoice.status.unpaid', 'Created')}</MenuItem>
                            <MenuItem value="DELIVERED">{t('invoice.status.delivered', 'Delivered')}</MenuItem>
                            <MenuItem value="PAID">{t('invoice.status.paid', 'Paid')}</MenuItem>
                            <MenuItem value="REPLACED">{t('invoice.status.replaced', 'Replaced')}</MenuItem>
                            <MenuItem value="CANCELLED">{t('invoice.status.cancelled', 'Cancelled')}</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{minWidth: 120}} disabled={invoicesLoadError}>
                        <InputLabel>{t('invoices.filter.year')}</InputLabel>
                        <Select
                            value={filterYear}
                            label={t('invoices.filter.year')}
                            onChange={e => setFilterYear(e.target.value)}
                        >
                            <MenuItem value="">{t('invoices.filter.all')}</MenuItem>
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
                        sx={{ml: 1}}
                        disabled={invoicesLoadError}
                    >
                        {t('invoices.filter.clear')}
                    </Button>
                </Box>
                {/* END FILTER BAR */}
                <TableContainer component={Paper} sx={{mt: 4, minWidth: 1200}}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {orderedColumns.map((col, idx) => (
                                    <TableCell
                                        key={col.key}
                                        onClick={() => handleSort(col.key)}
                                        sx={{cursor: 'pointer', fontWeight: 'bold'}}
                                    >
                                        {col.label}
                                        {orderBy === col.key ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredInvoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    {orderedColumns.map(col => (
                                        <TableCell key={col.key}
                                                   align={col.key === 'total' || col.key === 'invoice_number' ? 'right' : 'left'}>
                                            {/* Render value based on col.key */}
                                            {col.key === 'invoice_number' && invoice.invoice_number}
                                            {col.key === 'householdId' && getHouseholdName(invoice.householdId)}
                                            {col.key === 'status' && invoice.status}
                                            {col.key === 'generatedTime' && new Date(invoice.generatedTime).toLocaleString()}
                                            {col.key === 'dueDate' && new Date(invoice.dueDate).toLocaleDateString()}
                                            {col.key === 'products' && (
                                                invoice.products.map((product, index) => (
                                                    <div
                                                        key={index}>{getname(product.productId)} x {product.quantity}</div>
                                                ))
                                            )}
                                            {col.key === 'quantity' && (
                                                invoice.products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0)
                                            )}
                                            {col.key === 'inactive' && (
                                                invoice.inactive ? t('invoices.table.yes', 'Yes') : t('invoices.table.no', 'No')
                                            )}
                                            {col.key === 'total' && calculateTotal(invoice).toFixed(2)}
                                            {col.key === 'actions' && (
                                                <>
                                                    <IconButton onClick={() => handleEdit(invoice)} color="primary"
                                                                disabled={invoice.status !== 'CREATED'}>
                                                        <EditIcon/>
                                                    </IconButton>
                                                    <IconButton onClick={() => openDeleteDialog(invoice.id)}
                                                                color="error" disabled={invoice.status !== 'CREATED'}>
                                                        <DeleteIcon/>
                                                    </IconButton>
                                                    <IconButton onClick={() => fetchInvoiceDocument(invoice.id)}
                                                                color="primary" disabled={!invoice.invoice_file_path}>
                                                        <EditDocument/>
                                                    </IconButton>
                                                </>
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Container>
            <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
                <DialogTitle>{t('invoices.delete.title')}</DialogTitle>
                <DialogContent>
                    {t('invoices.delete.confirm')}
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeDeleteDialog} color="primary">{t('buttons.cancel')}</Button>
                    <Button onClick={handleDelete} color="error" autoFocus>{t('buttons.delete')}</Button>
                </DialogActions>
            </Dialog>
            {/* ERROR DIALOG */}
            <Dialog open={errorDialog.open} onClose={() => setErrorDialog({open: false, message: ''})}>
                <DialogTitle>{t('invoices.form.error_title', 'Error')}</DialogTitle>
                <DialogContent>
                    <Typography>{errorDialog.message}</Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setErrorDialog({open: false, message: ''})}>{t('common.close', 'Close')}</Button>
                </DialogActions>
            </Dialog>
            <Dialog open={pdfDialog.open} onClose={closeDocumentDialog} fullWidth maxWidth="lg"
                    slotProps={{
                        paper: {
                            sx: {
                                resize: 'both',
                                overflow: 'auto',
                                minWidth: '300px',
                                minHeight: '1000px',
                            },
                        },
                    }}>
                <DialogTitle>{t('invoices.form.document_title', 'Document')}</DialogTitle>
                <DialogContent>
                    <iframe
                        src={pdfDocument}
                        width="100%"
                        height="100%"
                        title="Invoice Document"
                    />
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setPdfDialog({open: false})}>{t('common.close', 'Close')}</Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
}

export default Invoices;
