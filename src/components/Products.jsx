import React, {useContext, useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Grid,
    Paper,
    Switch,
    TextField,
    Typography,
    useTheme
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {ColorModeContext} from '../theme/ThemeContext';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";
import TagControl from "./TagControl";
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {handleReplaceArray, handleUpdate, upsertArray} from "../utils/stateUtils";
import {upsertProducts} from "../api/product";
import {AdapterDateFns} from "@mui/x-date-pickers/AdapterDateFns";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";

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

const initialProduct = {
    id: null,
    code: '',
    name: '',
    price: '',
    quantity: 1,
    tags: [],
    inactive: false,
};

const NO_OF_ROWS_PER_PAGE = 'products.noOfRowsPerPage';

function Products() {
    const {t} = useTranslation();
    const codeInputRef = useRef(null);

    // // Callback ref for Code field
    // const codeInputCallbackRef = node => {
    //     codeInputRef.current = node;
    //     if (node && shouldFocusCode) {
    //         // Double requestAnimationFrame to ensure browser paint
    //         requestAnimationFrame(() => {
    //             requestAnimationFrame(() => {
    //                 node.focus();
    //                 try {
    //                     // If empty, set caret to start
    //                     if (node.value.length === 0) {
    //                         node.setSelectionRange(0, 0);
    //                     } else {
    //                         // Otherwise, select end
    //                         node.setSelectionRange(node.value.length, node.value.length);
    //                     }
    //                 } catch {
    //                 }
    //                 setShouldFocusCode(false);
    //             });
    //         });
    //     }
    // };

    const [products, setProducts] = useState(() => {
        const savedProducts = localStorage.getItem('products');
        return savedProducts ? JSON.parse(savedProducts) : [];
    });
    const [formData, setFormData] = useState(initialProduct);
    const [editingId, setEditingId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [productsLoadError, setProductsLoadError] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [submitError, setSubmitError] = useState('');
    const [selectedItems, setSelectedItems] = useState([]);
    const [disabledRow, setDisabledRow] = useState(null);

    const navigate = useNavigate();
    const theme = useTheme();
    const colorMode = useContext(ColorModeContext);

    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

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

    const toProductList = () => {
        return products ? products.map(product => {
            return {
                id: product.id,
                code: product.code,
                name: product.name,
                price: product.price,
                quantity: product.quantity,
                tags: product.tags.map(tag => tag.name),
                actions: {
                    edit: true,
                    delete: true,
                    doc: false
                }
            };
        }) : [];
    }

    // Set flag after add/clear
    const handleAddOrClear = (...args) => {
        setFormData(initialProduct);
        setEditingId(null);
        setValidationErrors({});
        setShouldFocusCode(true);
    };

    // const handleInputChange = (e) => {
    //     const {name, value} = e.target;
    //     if (name === 'price') {
    //         // Only allow numbers and decimal point
    //         const numericValue = value.replace(/[^0-9.]/g, '');
    //         // Ensure only one decimal point
    //         const parts = numericValue.split('.');
    //         const formattedValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : numericValue;
    //         setFormData(prev => ({
    //             ...prev,
    //             [name]: formattedValue
    //         }));
    //     } else if (name === 'quantity') {
    //         let val = value.replace(/[^0-9]/g, '');
    //         if (val === '' || parseInt(val, 10) < 1) val = '1';
    //         setFormData(prev => ({...prev, quantity: val}));
    //     } else {
    //         setFormData(prev => ({
    //             ...prev,
    //             [name]: value
    //         }));
    //     }
    // };

    const validate = () => {
        const newErrors = {};
        if (!formData.code) newErrors.code = 'Required';
        if (!formData.name) newErrors.name = 'Required';
        if (!formData.price) newErrors.price = 'Required';
        if (!formData.quantity) newErrors.quantity = 'Required';
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (product, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertProducts(product, id);
            if (!response.ok) {
                // TODO: Show dialog er error above button
                setSubmitError(id ? t('products.error.update', 'Failed to update household. Server unavailable.') : t('products.error.register', 'Failed to register household. Server unavailable.'));
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new product was saved and the products to show were restricted initially, so add to the restricted list
                selectedItems.push(response.item.id)
            }

            if (id) {
                setEditingId(null);
            }

            upsertArray(setProducts(), response.item);
            if (cleanup) {
                setFormData(initialProduct);
                setShouldFocusCode(true);
                setValidationErrors({});
            }
        } catch (err) {
            if (!submitError) setSubmitError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
        } finally {
            setDisabledRow(null);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        if (!validate()) return;
        await upsert(formData, editingId, true);
    };

    const handleInputChange = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.value);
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

    const handleActivateToggle = (id) => {
        const product = products.find(i => i.id === id);
        const updated = {...products, inactive: !products.inactive};
        // Cleanup if we updated the one we are editing
        upsert(updated, id, editingId === id);
    }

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
            setFormData(initialProduct);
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
        handleReplaceArray(setFormData, 'tags', event.target.value);
        // setFormData(prev => ({...prev, tags: event.target.value}));
    };

    // --- ERROR DIALOG STATE ---
    const [errorDialog, setErrorDialog] = useState({open: false, message: ''});

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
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
                                        error={!!validationErrors.code}
                                        helperText={!!validationErrors.code ? t('products.form.required', 'Required') : ''}
                                        disabled={productsLoadError}
                                        inputRef={node => codeInputRef.current = node}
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
                                        error={!!validationErrors.name}
                                        helperText={!!validationErrors.name ? t('products.form.required', 'Required') : ''}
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
                                        type="number"
                                        inputProps={{
                                            inputMode: 'decimal',
                                            pattern: '[0-9]*\\.?[0-9]*'
                                        }}
                                        fullWidth
                                        error={!!validationErrors.price}
                                        helperText={!!validationErrors.price ? t('products.form.required', 'Required') : ''}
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
                                        onChange={handleInputChange}
                                        // onChange={e => {
                                        //     let val = e.target.value.replace(/[^0-9]/g, '');
                                        //     if (val === '' || parseInt(val, 10) < 1) val = '1';
                                        //     setFormData(prev => ({...prev, quantity: val}));
                                        // }}
                                        type="number"
                                        slotProps={{
                                            input: {
                                                inputMode: 'numeric',
                                                pattern: '[0-9]*',
                                                step: 1,
                                                min: 1,
                                                // maxLength: 5,
                                                onInput: (e) => {
                                                    if (e.target.value.length > 5) {
                                                        e.target.value = e.target.value.slice(0, 5);
                                                    }
                                                },
                                                onKeyDown: (e) => {
                                                    if (['e', 'E', '.', '+', '-'].includes(e.key)) {
                                                        e.preventDefault();
                                                    }
                                                }
                                            }
                                        }}
                                        // inputProps={{min: 1, maxLength: 5}}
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
                                                name={'inactive'}
                                                checked={!!formData.inactive}
                                                onChange={handleInputChange}
                                                // onChange={e => setFormData(prev => ({
                                                //     ...prev,
                                                //     inactive: e.target.checked
                                                // }))}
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
                                            setFormData(initialProduct);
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

                <Grid sx={{mx: 'auto', mt: 2}}>
                    <EnhancedTable header={t('invoices.table.header.title')}
                                   columns={columns}
                                   rows={toProductList()}
                                   shouldFilterActive={true}
                                   activeColumnNane={'inactive'}
                                   initialOrderBy={'name'}
                                   initialOrder={Order.ASCENDING}
                                   isDisabled={productsLoadError}
                                   disabledRow={disabledRow}
                                   isRowSelectable={false}
                                   canEdit={(_) => {
                                       return true;
                                   }}
                                   onEdit={handleEdit}
                                   canDelete={(id) => {
                                       return true;
                                   }}
                                   onDelete={id => {
                                   }}
                                   canShowDoc={(id) => {
                                       return false;
                                   }}
                                   onShowDoc={(id) => {
                                   }}
                                   onActivateToggle={handleActivateToggle}
                                   onSelected={(id) => {
                                   }}
                                   defaultRowPerPage={noOfRosPerPage}
                                   onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                    />
                </Grid>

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
        </LocalizationProvider>
    );
}

export default Products;
