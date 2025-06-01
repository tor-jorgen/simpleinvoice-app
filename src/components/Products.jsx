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
    Grid,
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
import TagControl from "./TagControl";
import {Align, CellType} from "./EnhancedTable";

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
        id: 'code',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.code',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'name',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.name',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'price',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.price',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'quantity',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.quantity',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'tags',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.tags',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'active',
        type: CellType.SWITCH,
        disablePadding: false,
        label: 'products.table.active',
        align: Align.LEFT,
        filterable: true,
        tooltips: {on: 'products.table.active_tooltip', off: 'products.table.inactive_tooltip'},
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

const initialFormState = {
    id: null,
    code: '',
    name: '',
    price: '',
    quantity: 1,
    tags: [],
    inactive: false,
};

function Products() {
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

    const [products, setProducts] = useState(() => {
        const savedProducts = localStorage.getItem('products');
        return savedProducts ? JSON.parse(savedProducts) : [];
    });
    const [formData, setFormData] = useState(initialFormState);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [productsLoadError, setProductsLoadError] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [filterText, setFilterText] = useState('');
    const [filterInactive, setFilterInactive] = useState('');
    const navigate = useNavigate();
    const theme = useTheme();
    const colorMode = useContext(ColorModeContext);

    // Sorting state
    const [sortConfig, setSortConfig] = useState({key: 'name', direction: 'asc'});

    const sortableColumns = [
        {key: 'code', label: t('products.table.code', 'Code')},
        {key: 'name', label: t('products.table.name', 'Name')},
        {key: 'price', label: t('products.table.price', 'Price')}
    ];

    function handleSort(column) {
        setSortConfig(prev => {
            if (prev.key === column) {
                return {key: column, direction: prev.direction === 'asc' ? 'desc' : 'asc'};
            }
            return {key: column, direction: 'asc'};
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
        fetch(`${API_BASE_URL}/products`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch products');
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data.products)) {
                    setProducts(data.products.map(p => ({
                        ...p,
                        inactive: !!p.inactive,
                        quantity: p.quantity !== undefined ? p.quantity : 1
                    })));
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
            setFormData(prev => ({...prev, quantity: val}));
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
            currency: 'EUR', // TODO: make this configurable
            tags: formData.tags,
            inactive: !!formData.inactive,
        };
        try {
            let response, saved;
            if (editingId !== null) {
                // PUT update, use id from formData
                response = await fetch(`${API_BASE_URL}/products/${formData.id}`, {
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
                        tags: saved.tags,
                        inactive: !!saved.inactive,
                    } : product
                ));
                setEditingId(null);
            } else {
                // POST create, id is null initially
                response = await fetch(`${API_BASE_URL}/products`, {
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
                    tags: saved.tags,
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
                message: editingId !== null ? 'Failed to update product.' : 'Failed to create product.'
            });
        }
    };

    const handleEdit = (product) => {
        setFormData({
            ...product,
            price: product.price.toString(),
            quantity: product.quantity !== undefined ? product.quantity : 1,
            tags: product.tags,
            inactive: !!product.inactive
        });
        setEditingId(product.id);
        setShouldFocusCode(true);
    };

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        try {
            const response = await fetch(`${API_BASE_URL}/products/${deleteDialog.id}`, {
                method: 'DELETE',
                headers: {
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
            });
            if (![200, 201, 204].includes(response.status)) throw new Error('Failed to delete product');
            setProducts(products.filter((product) => product.id !== deleteDialog.id));
            setFormData(initialFormState);
            setEditingId(null);
            setShouldFocusCode(true);
        } catch (err) {
            setErrorDialog({open: true, message: 'Failed to delete product.'});
        }
        setDeleteDialog({open: false, id: null});
    };

    const openDeleteDialog = (id) => {
        setDeleteDialog({open: true, id});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog({open: false, id: null});
    };

    const handleTagsChanged = (event) => {
        setFormData(prev => ({...prev, tags: event.target.value}));
    };

    // --- ERROR DIALOG STATE ---
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});

    return (
        <Container maxWidth="lg">
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('products.title', 'Register Products')}</Typography>
                    {productsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Grid sx={{mx: 'auto', mb: 2}}>
                <Paper sx={{
                    p: 4, mx: 'auto', mt: 2,
                    opacity: productsLoadError ? 0.5 : 1,
                    pointerEvents: productsLoadError ? 'none' : 'auto'
                }}>
                    <Typography variant="h5" sx={{mb: 4}}
                                gutterBottom>{editingId !== null ? t('products.edit_product', 'Edit Product') : t('products.register_product', 'Register New Product')}</Typography>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid size={{xs: 4, sm: 2}}>
                                <TextField
                                    name="code"
                                    label={<span>{t('products.form.code', 'Product Code')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    fullWidth
                                    error={!!errors.code}
                                    helperText={!!errors.code ? t('products.form.required', 'Required') : ''}
                                    disabled={productsLoadError}
                                    inputRef={codeInputCallbackRef}
                                />
                            </Grid>
                            <Grid size={{xs: 10, sm: 5}}>
                                <TextField
                                    name="name"
                                    label={<span>{t('products.form.name', 'Product Name')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    fullWidth
                                    error={!!errors.name}
                                    helperText={!!errors.name ? t('products.form.required', 'Required') : ''}
                                    disabled={productsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 4, sm: 2}}>
                                <TextField
                                    name="price"
                                    label={<span>{t('products.form.price', 'Price')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    type="text"
                                    inputProps={{
                                        inputMode: 'decimal',
                                        pattern: '[0-9]*\\.?[0-9]*'
                                    }}
                                    fullWidth
                                    error={!!errors.price}
                                    helperText={!!errors.price ? t('products.form.required', 'Required') : ''}
                                    sx={{flex: 1}}
                                    disabled={productsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 4, sm: 2}}>
                                <TextField
                                    name="quantity"
                                    label={<span>{t('products.form.quantity', 'Quantity')}<span
                                        style={{color: '#d32f2f'}}> *</span></span>}
                                    value={formData.quantity}
                                    onChange={e => {
                                        let val = e.target.value.replace(/[^0-9]/g, '');
                                        if (val === '' || parseInt(val, 10) < 1) val = '1';
                                        setFormData(prev => ({...prev, quantity: val}));
                                    }}
                                    type="number"
                                    inputProps={{min: 1, maxLength: 5}}
                                    disabled={productsLoadError}
                                />
                            </Grid>
                            <Grid size={{xs: 14, sm: 7}} mt={-2}>
                                <TagControl disabled={productsLoadError} label={t('products.form.tags', 'Tags')}
                                            selectedTags={formData.tags} onChange={handleTagsChanged}/>
                            </Grid>
                            <Grid>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={!!formData.inactive}
                                            onChange={e => setFormData(prev => ({...prev, inactive: e.target.checked}))}
                                            color="primary"
                                            disabled={productsLoadError}
                                        />
                                    }
                                    label={t('products.form.inactive', 'Inactive')}
                                />
                            </Grid>
                        </Grid>

                        <Grid mt={2} gap={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                type="submit"
                                sx={{mr: 2}}
                                disabled={productsLoadError}
                            >
                                {editingId !== null ? t('products.form.update', 'Update Product') : t('products.form.add', 'Add Product')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                onClick={handleAddOrClear}
                                disabled={productsLoadError}
                            >
                                {t('products.form.clear', 'CLEAR')}
                            </Button>
                            {editingId !== null && (
                                <Button
                                    sx={{mt: 2, ml: 2}}
                                    onClick={() => {
                                        setEditingId(null);
                                        setFormData(initialFormState);
                                    }}
                                    disabled={productsLoadError}
                                >
                                    {t('products.form.cancel', 'Cancel')}
                                </Button>
                            )}
                        </Grid>
                    </form>
                </Paper>
            </Grid>

            {/* FILTER BAR FOR PRODUCTS LIST */}
            <Box sx={{
                mb: 2,
                mt: 3,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                maxWidth: 1000,
                mx: 'auto',
                opacity: productsLoadError ? 0.5 : 1,
                pointerEvents: productsLoadError ? 'none' : 'auto'
            }}>
                <TextField
                    label={t('products.filter.search', 'Search by Code or Name')}
                    variant="outlined"
                    size="small"
                    value={filterText}
                    onChange={e => setFilterText(e.target.value)}
                    sx={{minWidth: 380, maxWidth: 500}}
                    disabled={productsLoadError}
                />
                <FormControl size="small" sx={{minWidth: 120}} disabled={productsLoadError}>
                    <InputLabel>{t('products.filter.inactive', 'Inactive')}</InputLabel>
                    <Select
                        value={filterInactive}
                        label={t('products.filter.inactive', 'Inactive')}
                        onChange={e => setFilterInactive(e.target.value)}
                    >
                        <MenuItem value="">{t('products.filter.all', 'All')}</MenuItem>
                        <MenuItem value="false">{t('products.filter.active', 'Active')}</MenuItem>
                        <MenuItem value="true">{t('products.filter.inactive', 'Inactive')}</MenuItem>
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
                    disabled={productsLoadError}
                >
                    {t('products.filter.clear', 'Clear Filter')}
                </Button>
            </Box>
            {/* END FILTER BAR */}
            <TableContainer component={Paper} sx={{
                mt: 2,
                maxWidth: 1000,
                mx: 'auto',
                opacity: productsLoadError ? 0.5 : 1,
                pointerEvents: productsLoadError ? 'none' : 'auto'
            }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            {sortableColumns.map(col => (
                                <TableCell
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    sx={{cursor: productsLoadError ? 'not-allowed' : 'pointer', fontWeight: 'bold'}}
                                >
                                    {col.label}
                                    {sortConfig.key === col.key ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                                </TableCell>
                            ))}
                            <TableCell>{t('products.table.quantity', 'Quantity')}</TableCell>
                            <TableCell>{t('products.table.tags', 'Tags')}</TableCell>
                            <TableCell>{t('products.table.inactive', 'Inactive')}</TableCell>
                            <TableCell>{t('products.table.actions', 'Actions')}</TableCell>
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
                                <TableRow key={product.id} style={{
                                    pointerEvents: productsLoadError ? 'none' : 'auto',
                                    opacity: productsLoadError ? 0.5 : 1
                                }}>
                                    <TableCell>{product.code}</TableCell>
                                    <TableCell>{product.name}</TableCell>
                                    <TableCell>{Number(product.price).toFixed(2)}</TableCell>
                                    <TableCell>{product.quantity}</TableCell>
                                    <TableCell>
                                        {product.tags.map((tag, i) => (
                                            <div key={tag.id}>{tag.name}</div>
                                        ))}
                                    </TableCell>
                                    <TableCell>{product.inactive ? t('buttons.yes', 'Yes') : t('buttons.no', 'No')}</TableCell>
                                    <TableCell>
                                        <IconButton onClick={() => handleEdit(product)}
                                                    disabled={productsLoadError}><EditIcon/></IconButton>
                                        <IconButton onClick={() => openDeleteDialog(product.id)}
                                                    disabled={productsLoadError}><DeleteIcon/></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
                <DialogTitle>{t('products.delete.title', 'Confirm Delete')}</DialogTitle>
                <DialogContent>{t('products.delete.message', 'Are you sure you want to delete this product?')}</DialogContent>
                <DialogActions>
                    <Button onClick={closeDeleteDialog} color="primary" disabled={productsLoadError}>
                        {t('buttons.cancel', 'Cancel')}
                    </Button>
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={productsLoadError}>
                        {t('buttons.delete', 'Delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={errorDialog.open} onClose={() => setErrorDialog({open: false, message: ''})}>
                <DialogTitle>{t('common.error.title', 'Error')}</DialogTitle>
                <DialogContent>{errorDialog.message}</DialogContent>
                <DialogActions>
                    <Button onClick={() => setErrorDialog({open: false, message: ''})} color="primary"
                            autoFocus>{t('buttons.ok', 'OK')}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default Products;
