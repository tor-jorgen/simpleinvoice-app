import React, {useContext, useEffect, useRef, useState} from 'react';
import {Button, Container, FormControlLabel, Grid, Paper, Switch, TextField, Typography} from '@mui/material';
import {useTranslation} from 'react-i18next';
import TagControl from "../components/TagControl";
import EnhancedTable, {Align, CellType, Order} from "../components/EnhancedTable";
import {handleAddToStateArray, handleReplaceArray, handleUpdate, upsertArray} from "../utils/stateUtils";
import {deleteProduct, getProducts, upsertProducts} from "../api/product";
import {AdapterDateFns} from "@mui/x-date-pickers/AdapterDateFns";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import IntegerField from "../components/IntegerField";
import {getLocale, toLocalizedCurrency} from "../utils/localUtils";
import DecimalField from "../components/DecimalField";
import {SettingsContext} from "../settings/SettingsContext";
import ErrorDialog from "../components/ErrorDialog";
import DeleteDialog from "../components/DeleteDialog";
import RequiredLabel from "../components/RequiredLabel";
import ErrorCode from "../model/ErrorCodes";
import Selector from "../components/Selector";
import {getCurrencies, getCurrencyLabelKey} from "../model/Currency";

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
        id: 'quantity',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.quantity',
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
        id: 'currency',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.currency',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'taxPercentage',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.tax_percentage',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'totalPrice',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'products.table.total_price',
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
    quantity: 1,
    price: '',
    currency: 'NOK',
    taxPercentage: 0,
    totalPrice: '',
    tags: [],
    inactive: false,
};

const initialDeleteDialog = {open: false, id: null, name: null}

const NO_OF_ROWS_PER_PAGE = 'products.noOfRowsPerPage';

function Products() {
    const {t} = useTranslation();
    const {settings} = useContext(SettingsContext);
    const codeInputRef = useRef(null);
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState(initialProduct);
    const [editingId, setEditingId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [productsLoadError, setProductsLoadError] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(initialDeleteDialog);
    const [selectedItems, setSelectedItems] = useState([]);
    const [disabledRow, setDisabledRow] = useState(null);
    const [shouldFocusCode, setShouldFocusCode] = useState(true);
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: null});
    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

    useEffect(() => {
        getProducts(false).then(result => {
            result.ok ? setProducts(result.list) : setProductsLoadError(true);
        })
    }, []);

    const focusCode = () => {
        codeInputRef.current.focus();
    }

    useEffect(() => {
        if (shouldFocusCode && codeInputRef.current) {
            focusCode();
            setShouldFocusCode(false);
        }
    }, [shouldFocusCode]);

    // Calculate total price for the product, but only update if total has changed
    useEffect(() => {
        const taxPercentage = formData.taxPercentage ? formData.taxPercentage / 100 : 0;
        const totalPrice = 1.0 * formData.price + (formData.price * taxPercentage);
        handleUpdate(setFormData, 'totalPrice', totalPrice);
    }, [formData.price, formData.taxPercentage]);

    const toProductList = () => {
        return products ? products.map(product => {
            return {
                id: product.id,
                code: product.code,
                name: product.name,
                price: toLocalizedCurrency(product.price),
                quantity: product.quantity,
                currency: t(getCurrencyLabelKey(product.currency)),
                taxPercentage: product.taxPercentage,
                totalPrice: toLocalizedCurrency(product.totalPrice),
                inactive: product.inactive,
                tags: product.tags.map(tag => tag.name),
                actions: {
                    edit: true,
                    delete: true,
                    doc: false
                }
            };
        }) : [];
    }

    const handleClear = () => {
        setFormData(initialProduct);
        setEditingId(null);
        setValidationErrors({});
        setShouldFocusCode(true);
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.code) newErrors.code = true;
        if (!formData.name) newErrors.name = true;
        if (!String(formData.price)) newErrors.price = true;
        if (!String(formData.quantity)) newErrors.quantity = true;
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (product, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertProducts(product, id);
            if (!response.ok) {
                setErrorDialog({open: true, messageKey: id ? 'products.error.update' : 'products.error.register'})
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new product was saved and the products to show were restricted initially, so add to the restricted list
                handleAddToStateArray(setSelectedItems, response.item.id);
            }

            if (id) {
                setEditingId(null);
            }

            upsertArray(setProducts, response.item);
            if (cleanup) {
                setFormData(initialProduct);
                setShouldFocusCode(true);
                setValidationErrors({});
            }
        } catch (err) {
            setErrorDialog({open: true, messageKey: id ? 'products.error.update' : 'products.error.register'})
        } finally {
            setDisabledRow(null);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        closeErrorDialog();
        if (!validate()) return;
        formData.currency = settings.defaultCurrency; //TODO
        await upsert(formData, editingId, true);
    };

    const handleInputChange = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.value);
    };

    const handleInactiveToggle = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.checked)
    }

    const handleEdit = (id) => {
        const product = products.find(i => i.id === id);
        setFormData(product);
        setEditingId(id);
        setShouldFocusCode(true);
    };

    const handleListActiveToggle = (id) => {
        const product = products.find(i => i.id === id);
        const updated = {...product, inactive: !product.inactive};
        // Cleanup if we updated the one we are editing
        upsert(updated, id, editingId === id);
    }

    const handleDelete = async () => {
        if (!deleteDialog.id) return;
        const response = await deleteProduct(deleteDialog.id);
        if (response.ok) {
            setProducts(products.filter((product) => product.id !== deleteDialog.id));
            setFormData(initialProduct);
            setEditingId(null);
            setShouldFocusCode(true);
        } else {
            if (response.errorCodes?.includes(ErrorCode.FOREIGN_KEY_VIOLATION)) {
                setErrorDialog({open: true, messageKey: 'products.delete.failed_foreign_key'});
            } else {
                setErrorDialog({open: true, messageKey: 'products.delete.failed'});
            }
        }
        setDeleteDialog(initialDeleteDialog);
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: null});
    };

    const openDeleteDialog = (id, name) => {
        setDeleteDialog({open: true, id, name});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog(initialDeleteDialog);
    };

    const handleTagsChanged = (event) => {
        handleReplaceArray(setFormData, 'tags', event.target.value);
    };

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={getLocale().locale}>
            <Container maxWidth="lg" sx={{mt: 2}}>
                <Paper sx={{p: 2, mb: 2}}>
                    <Typography variant="h4" gutterBottom>{t('products.title')}</Typography>
                    {productsLoadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.error.server_unavailable')}
                        </Typography>
                    )}
                </Paper>

                <Grid container>
                    <Paper sx={{
                        opacity: productsLoadError ? 0.5 : 1,
                        pointerEvents: productsLoadError ? 'none' : 'auto'
                    }}>
                        <Typography variant="h5" sx={{mb: 4}}
                                    gutterBottom>{editingId !== null ? t('products.edit_product') : t('products.register_product')}</Typography>
                        <form onSubmit={handleSubmit}>
                            <Grid container spacing={2}>
                                <Grid container size={{xs: 12, sm: 12}}>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <TextField
                                            name="code"
                                            label={RequiredLabel({label: t('products.form.code')})}
                                            value={formData.code}
                                            onChange={handleInputChange}
                                            fullWidth
                                            error={!!validationErrors.code}
                                            helperText={!!validationErrors.code ? t('common.required') : ''}
                                            disabled={productsLoadError}
                                            inputRef={node => codeInputRef.current = node}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 10, sm: 5}}>
                                        <TextField
                                            name="name"
                                            label={RequiredLabel({label: t('products.form.name')})}
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            fullWidth
                                            error={!!validationErrors.name}
                                            helperText={!!validationErrors.name ? t('common.required') : ''}
                                            disabled={productsLoadError}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <IntegerField
                                            name='quantity'
                                            labelKey={'products.form.quantity'}
                                            required
                                            value={formData.quantity}
                                            disabled={productsLoadError}
                                            minValue={1}
                                            maxLength={6}
                                            error={!!validationErrors.quantity}
                                            helperText={!!validationErrors.quantity ? t('common.required') : t('products.form.quantity_help')}
                                            onChange={handleInputChange}
                                        />
                                    </Grid>
                                </Grid>
                                <Grid container size={{xs: 12, sm: 12}} sx={{mb: 2}}>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <DecimalField
                                            name='price'
                                            labelKey={'products.form.price'}
                                            required
                                            value={formData.price}
                                            disabled={productsLoadError}
                                            maxLength={10}
                                            error={!!validationErrors.price}
                                            helperText={!!validationErrors.price ? t('common.required') : ''}
                                            onChange={handleInputChange}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <Selector
                                            name="currency"
                                            current={formData.currency}
                                            labelKey={'products.form.currency'}
                                            required
                                            disabled={productsLoadError}
                                            selectables={getCurrencies()}
                                            onChange={handleInputChange}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <IntegerField
                                            name='taxPercentage'
                                            labelKey={'products.form.tax_percentage'}
                                            value={formData.taxPercentage}
                                            disabled={productsLoadError}
                                            maxLength={6}
                                            onChange={handleInputChange}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <DecimalField
                                            name='totalPrice'
                                            labelKey={'products.form.total_price'}
                                            value={formData.totalPrice}
                                            disabled
                                            maxLength={10}
                                            error={!!validationErrors.totalPrice}
                                            helperText={!!validationErrors.totalPrice ? t('common.required') : ''}
                                            onChange={handleInputChange}
                                        />
                                    </Grid>
                                </Grid>
                                <Grid size={{xs: 14, sm: 7}} mt={-2}>
                                    <TagControl disabled={productsLoadError} label={t('products.form.tags')}
                                                selectedTags={formData.tags} onChange={handleTagsChanged}/>
                                </Grid>
                                <Grid>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                name={'inactive'}
                                                checked={!!formData.inactive}
                                                onChange={handleInactiveToggle}
                                                color="primary"
                                                disabled={productsLoadError}
                                            />
                                        }
                                        label={t('products.form.inactive')}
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
                                    {editingId !== null ? t('products.form.update') : t('products.form.add')}
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={handleClear}
                                    disabled={productsLoadError}
                                >
                                    {t('buttons.clear')}
                                </Button>
                            </Grid>
                        </form>
                    </Paper>
                </Grid>

                <Grid sx={{mx: 'auto', mt: 2}}>
                    <EnhancedTable header={t('products.table.header.title')}
                                   columns={columns}
                                   rows={toProductList()}
                                   shouldFilterActive={true}
                                   activeColumnNane={'inactive'}
                                   initialOrderBy={'name'}
                                   initialOrder={Order.ASCENDING}
                                   isDisabled={productsLoadError}
                                   disabledRow={disabledRow}
                                   isRowSelectable={false}
                                   canEdit={() => {
                                       return true;
                                   }}
                                   onEdit={handleEdit}
                                   canDelete={() => {
                                       return true;
                                   }}
                                   onDelete={openDeleteDialog}
                                   canShowDoc={() => {
                                       return false;
                                   }}
                                   onShowDoc={() => {
                                   }}
                                   onActivateToggle={handleListActiveToggle}
                                   onSelected={() => {
                                   }}
                                   defaultRowPerPage={noOfRosPerPage}
                                   onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                    />
                </Grid>

                <ErrorDialog errorKey={errorDialog.messageKey}
                             openDialog={errorDialog.open}
                             onClose={closeErrorDialog}/>

                <DeleteDialog what={deleteDialog.name}
                              openDialog={deleteDialog.open}
                              onClose={closeDeleteDialog}
                              onDelete={handleDelete}/>
            </Container>
        </LocalizationProvider>
    );
}

export default Products;
