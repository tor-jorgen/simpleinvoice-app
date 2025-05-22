import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from "react-i18next";
import {getStatusMenuItems, INVOICE_STATUS_CREATED} from "./Status";
import {addDays} from "date-fns";
import SearchableSelect from "./SearchableSelect";
import {API_BASE_URL} from "./Const";
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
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
    TextField,
    Typography,
    useTheme
} from "@mui/material";
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {DateTimePicker} from "@mui/x-date-pickers/DateTimePicker";
import {useLocation} from "react-router-dom";
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import TagControl from "./TagControl";
import PdfDialog, {fetchPdfDocument} from "./PdfDialog";

const defaultStatus = INVOICE_STATUS_CREATED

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
        id: 'invoiceNumber',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.invoice_number',
        align: Align.RIGHT,
        filterable: true,
    },
    {
        id: 'householdName',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.household',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'address',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.address',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'status',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.status',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'generatedDate',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.generated_time',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'dueDate',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.due_date',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'lines',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.products',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'totalPrice',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.total_price',
        align: Align.RIGHT,
        filterable: true,
    },
    {
        id: 'tags',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.tags',
        align: Align.LEFT,
        filterable: true,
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

const getInitialDueDate = (generatedTime) => {
    const defaultDueDays = parseInt(localStorage.getItem('defaultDueDays'), 10) || 30; // TODO: Get from settings
    return addDays(generatedTime, defaultDueDays);
};

const initialFormState = {
    id: '',
    invoice_number: '',
    generatedTime: new Date(),
    dueDate: getInitialDueDate(new Date()),
    household: {},
    status: defaultStatus,
    invoice_file_path: '',
    lines: [],
    tags: [],
};

const initialProductLine = {
    product: '',
    quantity: 1,
};

const loadHouseholds = (setHouseholds) => {
    fetch(`${API_BASE_URL}/households?active_only=true`)
        .then(res => res.json())
        .then(data => {
            if (data && Array.isArray(data.households)) {
                setHouseholds(data.households);
            } else {
                setHouseholds([]);
            }
        })
        .catch(() => setHouseholds([])); // TODO: Set error state to true
}

const loadProducts = (setProducts) => {
    fetch(`${API_BASE_URL}/products?active_only=true`)
        .then(res => res.json())
        .then(data => {
            if (data && Array.isArray(data.products)) {
                setProducts(data.products);
            } else {
                setProducts([]);
            }
        })
        .catch(() => setProducts([]));
}

function parseDate(date) {
    return date && !isNaN(Date.parse(date)) ? new Date(date) : '';
}

function mapInvoice(invoice) {
    return {
        id: invoice.id,
        invoice_number: invoice.invoice_number !== undefined && invoice.invoice_number !== null ? String(invoice.invoice_number) : '',
        status: invoice.status,
        generatedTime: parseDate(invoice.generated_date),
        dueDate: parseDate(invoice.due_date),
        household: {
            id: invoice.household.id,
            name: invoice.household.name,
            address: invoice.household.address,
            address2: invoice.household.address2,
            zip_code: invoice.household.zip_code,
            city: invoice.household.city,
            country: invoice.household.country,
            persons: invoice.household.persons.map(person => ({
                id: person.id,
                first_name: person.first_name,
                last_name: person.last_name,
                email_address: person.email_address,
                phone_number: person.phone_number
            }))
        },
        invoice_file_path: invoice.invoice_file_path,
        totalPrice: invoice.total_price,
        currency: invoice.currency,
        lines: Array.isArray(invoice.invoice_lines)
            ? invoice.invoice_lines.map(line => ({
                id: line.id,
                product: {
                    id: line.product?.id ?? '',
                    code: line.product?.code ?? '',
                    name: line.product?.name ?? '',
                    price: line.product?.price ?? 0,
                    currency: line.product?.currency ?? ''
                },
                quantity: line.quantity,
                totalPrice: line.total_price,
                currency: line.currency
            }))
            : [],
        tags: Array.isArray(invoice.tags)
            ? invoice.tags.map(tag => ({
                id: tag.id,
                name: tag.name
            }))
            : []
    };
}

const loadInvoices = (selectedItems, setInvoices, setLoadError) => {
    let queryParam = '';
    if (selectedItems.length > 0) {
        queryParam = `?ids=${selectedItems.join(',')}`;
    }

    fetch(`${API_BASE_URL || 'http://localhost:8080'}/invoices${queryParam}`)
        .then(res => res.json())
        .then(data => {
            if (data && Array.isArray(data.invoices)) {
                const loaded = data.invoices.map(inv => mapInvoice(inv));
                setInvoices(loaded);
                setLoadError(false);
            } else {
                setInvoices([]);
                setLoadError(true);
            }
        })
        .catch(err => {
            setInvoices([]);
            setLoadError(true);
            console.error('Failed to fetch invoices from backend:', err);
        });
};

function Invoices2() {
    const {t} = useTranslation();
    const theme = useTheme();
    const location = useLocation();

    // Data loaded from backend
    const [households, setHouseholds] = useState([]);
    const [products, setProducts] = useState([]);
    const [invoices, setInvoices] = useState([]);

    const [selectedItems, setSelectedItems] = useState([]);

    // Dialogs
    const [deleteDialog, setDeleteDialog] = useState({open: false, id: null});
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: null});
    const [pdfDocumentUrl, setPdfDocumentUrl] = useState(null);

    const [editingId, setEditingId] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const [formData, setFormData] = useState(() => ({
        ...initialFormState,
    }));
    const [validationErrors, setValidationErrors] = useState({});

    // Check if page was opened with a limited set of invoices
    const invoiceIds = location.state?.ids || [];
    if (invoiceIds.length > 0) {
        if (!selectedItems || selectedItems.length === 0) {
            setSelectedItems(invoiceIds)
        }
    }

    // Focus management
    const householdInputRef = useRef(null);
    const [shouldFocusHousehold, setShouldFocusHousehold] = useState(false);
    const productInputRefs = useRef([]); // Array of refs for each product line
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);
    const focusHousehold = () => {
        if (householdInputRef.current) {
            householdInputRef.current.focus();
        }
    };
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
    }, [shouldFocusProduct, formData.lines.length]);


    // When form loads
    useEffect(() => {
        loadInvoices(selectedItems, setInvoices, setLoadError)
        loadHouseholds(setHouseholds);
        loadProducts(setProducts);
        setShouldFocusHousehold(true);
    }, []);

    // Focus when shouldFocusHousehold is true and input is present (also on formData.householdId and formData.invoice_number change)
    useEffect(() => {
        if (shouldFocusHousehold && householdInputRef.current) {
            focusHousehold();
            setShouldFocusHousehold(false);
        }
    }, [shouldFocusHousehold, householdInputRef.current, formData.household, formData.invoice_number]);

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

    const updateInvoices = (invoice) => {
        setInvoices(prev => {
            const idx = prev.findIndex(p => p.id === invoice.id);
            if (idx !== -1) {
                // Replace existing
                const invoices = [...prev];
                invoices[idx] = invoice;
                return invoices;
            } else {
                // Add new
                return [...prev, invoice];
            }
        });
    };

    const addProductLine = () => {
        setFormData(prev => ({
            ...prev,
            lines: [...prev.lines, {...initialProductLine}]
        }));
        setShouldFocusProduct(true);
    };

    const handleProductLineChange = (index, field, value) => {
        const newlines = [...formData.lines];
        newlines[index] = {
            ...newlines[index],
            [field]: value
        };
        setFormData(prev => ({
            ...prev,
            lines: newlines
        }));
    };

    const handleProductChange = (idx, val) => {
        handleProductLineChange(idx, 'product', val);
    };

    const removeProductLine = (index) => {
        setFormData(prev => ({
            ...prev,
            lines: prev.lines.filter((_, i) => i !== index)
        }));
    };

    const resetForm = () => {
        setFormData({
            ...initialFormState,
            generatedTime: new Date(),
            dueDate: getInitialDueDate(new Date())
        });
        setShouldFocusHousehold(true);
    };

    const toInvoiceLines = () => {
        return invoices.map(inv => {
            // const household = households.find(h => h.id === inv.householdId);
            const lines = inv.lines.map(l => `${l.product.name} x ${l.quantity}`)
            const tags = inv.tags ? inv.tags.map(t => t.name) : []
            return {
                id: inv.id,
                invoiceNumber: inv.invoice_number,
                householdName: inv.household.name,
                address: inv.household.address,
                status: t(`invoice.status.${inv.status}`),
                generatedDate: inv.generatedTime,
                dueDate: inv.dueDate,
                lines: lines,
                totalPrice: inv.totalPrice,
                tags: tags,
                actions: {
                    edit: true,
                    delete: true,
                    doc: true
                }
            }
        })
    }

    const openDeleteDialog = (id) => {
        setDeleteDialog({open: true, id});
    };

    const closeDeleteDialog = () => {
        setDeleteDialog({open: false, id: null});
    };

    // const handleEdit = (invoiceId) => {
    //     const invoice = invoices.find(i => i.id === invoiceId);
    //     setFormData(invoice);
    //     setEditingId(invoice.id);
    //     setShouldFocusHousehold(true);
    // };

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
            await loadInvoices(selectedItems, setInvoices, setLoadError);
        } catch (error) {
            console.error('Error deleting invoice:', error);
        }
        closeDeleteDialog();
        resetForm(); // Clear the form after delete
        setShouldFocusHousehold(true);
    };

    const handleTagsChanged = (event) => {
        setFormData(prev => ({...prev, tags: event.target.value}));
    };

    const validate = () => {
        const newErrors = {};
        const required = t('common.required')
        if (!formData.household) newErrors.householdI = required;
        if (!formData.status) newErrors.status = required;
        if (!formData.dueDate) newErrors.dueDate = required;
        if (!formData.lines || formData.lines.length === 0) newErrors.lines = required;
        formData.lines?.forEach((line, idx) => {
            if (!line.product) newErrors[`product-${idx}-productId`] = required;
            if (!line.quantity) newErrors[`product-${idx}-quantity`] = required;
        });
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        // const selectedHousehold = households.find(h => h.id === formData.householdId);
        // if (!selectedHousehold) {
        //     console.error('Household not found');
        //     return;
        // }

        const invoiceLines = formData.lines.map((line, index) => {
            // const totalPrice = line.price * line.quantity;
            return {
                id: line.id || null,
                line_number: index + 1,
                product: {
                    id: line.product.id,
                    code: line.product.code,
                    name: line.product.name,
                    quantity: line.product.quantity ?? 0,
                    price: line.product.price,
                    currency: line.product.currency || 'EUR'
                },
                quantity: line.quantity,
                total_price: 0,
                currency: line.currency || 'EUR'
            };
        }).filter(line => line !== null);

        // const totalPrice = invoiceLines.reduce((sum, line) => sum + line.total_price, 0);

        const invoiceData = {
            invoice_number: formData.invoice_number,
            status: formData.status,
            generated_date: formData.generatedTime instanceof Date ? formData.generatedTime.toISOString() : formData.generatedTime,
            due_date: formData.dueDate instanceof Date ? formData.dueDate.toISOString() : formData.dueDate,
            finalized_date: formData.finalizedDate ? (formData.finalizedDate instanceof Date ? formData.finalizedDate.toISOString() : formData.finalizedDate) : null,
            household: {
                id: formData.household.id,
                name: formData.household.name,
                address: formData.household.address,
                address2: formData.household.address2,
                zip_code: formData.household.zip_code,
                city: formData.household.city,
                country: formData.household.country,
                persons: formData.household.persons.map(person => ({
                    id: person.id,
                    first_name: person.first_name,
                    last_name: person.last_name,
                    email_address: person.email_address,
                    phone_number: person.phone_number
                }))
            },
            total_price: 0,
            currency: 'EUR',
            invoice_lines: invoiceLines,
            tags: formData.tags,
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
                console.error('Error saving invoice:', response);
                setErrorDialog({
                    open: true,
                    messageKey: 'invoices.error.save'
                });
                return;
            }

            const savedInvoice = await response.json();
            if (invoiceIds.length > 0 && savedInvoice) {
                // A new invoice was saved and the invoices to show were restricted initially, so add to the restricted list
                selectedItems.push(savedInvoice.id)
            }

            updateInvoices(mapInvoice(savedInvoice));

            // Fetch invoices from backend to update local state
            // await fetchInvoicesFromBackend();
            resetForm();
        } catch (error) {
            console.error('Error saving invoice:', error);
            setErrorDialog({
                open: true,
                messageKey: 'invoices.error.save'
            });
        }
    };

    const getInvoice = (invoiceId) => {
        return invoices.find(i => i.id === invoiceId);
    }

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth='lg'>
                <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                    <Paper>
                        <Typography variant="h4" gutterBottom>{t('invoices.title', 'Register Invoices')}</Typography>
                        {loadError && (
                            <Typography color="error" sx={{mb: 0}}>
                                {t('server_unavailable', 'Server unavailable. Please try again later.')}
                            </Typography>
                        )}
                    </Paper>
                </Box>

                <Box sx={{mx: 'auto', mb: 2}}>
                    <Paper>
                        <form onSubmit={handleSubmit}>
                            <Grid container spacing={2}>
                                <Grid>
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
                                <Grid>
                                    <FormControl fullWidth margin="normal" sx={{minWidth: 300}}
                                                 error={!!validationErrors.household}
                                                 disabled={loadError}>
                                        <SearchableSelect
                                            options={households.map(h => ({label: h.name, value: h.id}))}
                                            value={formData.household.id}
                                            onChange={val => handleInputChange({
                                                target: {
                                                    name: 'household',
                                                    value: val
                                                }
                                            })}
                                            label={t('invoices.form.household')}
                                            disabled={loadError}
                                            error={!!validationErrors.household}
                                            helperText={validationErrors.household}
                                            name="household"
                                            inputRef={node => {
                                                // Used to set focus
                                                householdInputRef.current = node;
                                            }}
                                        />
                                    </FormControl>
                                </Grid>
                                <Grid>
                                    <FormControl fullWidth margin="normal" sx={{minWidth: 240, maxWidth: 400}}
                                                 error={!!validationErrors.status} disabled={loadError}>
                                        <InputLabel required>{t('invoices.form.status')}</InputLabel>
                                        <Select
                                            name="status"
                                            value={formData.status}
                                            label={t('invoices.form.status')}
                                            disabled={loadError}
                                            onChange={handleInputChange}
                                        >
                                            {getStatusMenuItems(formData.status, formData.id).map((item) =>
                                                <MenuItem
                                                    value={item.value}>{t(item.labelId, item.labelDefault)}</MenuItem>
                                            )}
                                        </Select>
                                        {!!validationErrors.status && <Typography variant="caption"
                                                                                  sx={{color: '#d32f2f'}}>{t('invoices.form.required')}</Typography>}
                                    </FormControl>
                                </Grid>
                                <Grid size={{xs: 5, sm: 3}}>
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
                                <Grid size={{xs: 4, sm: 2}}>
                                    <DatePicker
                                        label={t('invoices.form.due_date')}
                                        value={formData.dueDate}
                                        onChange={(newValue) => handleDateChange('dueDate', newValue)}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                margin: 'normal',
                                                error: !!validationErrors.dueDate,
                                                helperText: !!validationErrors.dueDate ? t('invoices.form.required') : '',
                                                disabled: loadError
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid size={{xs: 8, sm: 4}}>
                                    <TagControl sx={{minWidth: 500}} disabled={loadError}
                                                label={t('invoices.form.tags', 'Tags')}
                                                selectedTags={formData.tags} onChange={handleTagsChanged}/>
                                </Grid>
                            < /Grid>
                            <Typography variant="h6" sx={{mt: 3, mb: 2}}>
                                {t('invoices.form.products.header')}<span style={{color: '#d32f2f'}}> *</span>
                            </Typography>
                            {validationErrors.lines && formData.lines.length === 0 && (
                                <Typography variant="caption" sx={{color: '#d32f2f', mb: 2, display: 'block'}}>
                                    {t('invoices.form.required')}
                                </Typography>
                            )}
                            {formData.lines.length > 0 ? (
                                    <>
                                        {formData.lines.map((line, index) => {
                                            // const selectedProduct = products.find(p => p.id === line.product.id);
                                            const totalPrice = Number(line.product.price) * Number(line.quantity);
                                            return (
                                                <Grid container key={index} spacing={2} sx={{mb: 2}}>
                                                    <Grid size={{xs: 8, sm: 4}}>
                                                        <FormControl fullWidth sx={{flexGrow: 1}}
                                                                     error={!!validationErrors[`product-${index}-productId`]}
                                                                     disabled={loadError}>
                                                            <SearchableSelect
                                                                options={products.map(p => ({label: p.name, value: p.id}))}
                                                                value={line.product.id}
                                                                onChange={val => handleProductChange(index, val)}
                                                                label={t('products.form.name')}
                                                                disabled={loadError}
                                                                error={!!validationErrors[`product-${index}-productId`]}
                                                                helperText={validationErrors[`product-${index}-productId`]}
                                                                name={`product-${index}-productId`}
                                                                inputRef={node => {
                                                                    productInputRefs.current[index] = node;
                                                                }}
                                                            />
                                                        </FormControl>
                                                    </Grid>
                                                    <Grid>
                                                        <TextField
                                                            name="quantity"
                                                            label={t('invoices.form.quantity') + ' *'}
                                                            value={line.quantity}
                                                            onChange={e => handleProductLineChange(index, 'quantity', e.target.value.replace(/[^0-9]/g, ''))}
                                                            type="number"
                                                            sx={{width: 100}}
                                                            error={!!validationErrors[`product-${index}-quantity`]}
                                                            helperText={!!validationErrors[`product-${index}-quantity`] ? t('invoices.form.required') : ''}
                                                            disabled={loadError}
                                                        />
                                                    </Grid>
                                                    <Grid>
                                                        <TextField
                                                            label={t('invoices.form.total_price', 'Total Price')}
                                                            value={totalPrice.toFixed(2)}
                                                            InputProps={{readOnly: true, disabled: true}}
                                                            sx={{width: 120}}
                                                        />
                                                    </Grid>
                                                    <Grid>
                                                        <IconButton
                                                            onClick={() => removeProductLine(index)}
                                                            color="error"
                                                            sx={{ml: 1}}
                                                            disabled={loadError}
                                                        >
                                                            <DeleteIcon/>
                                                        </IconButton>
                                                    </Grid>
                                                </Grid>
                                            );
                                        })}
                                    </>
                                ) :
                                (<></>)
                            }
                            <Grid container spacing={2}>
                                <Grid>
                                    <Button
                                        variant="outlined"
                                        startIcon={<AddIcon/>}
                                        color="primary"
                                        onClick={addProductLine}
                                        sx={{mb: 2}}
                                        disabled={loadError}
                                    >
                                        {t('invoices.form.products.add')}
                                    </Button>
                                </Grid>
                                <Grid>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        sx={{mb: 2}}
                                        onClick={() => {
                                            setFormData(prev => ({
                                                ...prev,
                                                lines: prev.lines.length === 0 ? [] : [
                                                    ...prev.lines.slice(0, -1),
                                                    {...initialProductLine}
                                                ]
                                            }));
                                            setShouldFocusProduct(true);
                                        }}
                                        disabled={loadError || formData.lines.length === 0}
                                    >
                                        {t('invoices.form.products.clear')}
                                    </Button>
                                </Grid>
                            </Grid>
                            <Grid container spacing={2}
                                  sx={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', mb: 2}}>
                                <Grid>
                                    <TextField
                                        label={t('invoices.form.total_price')}
                                        value={(formData.lines.reduce((sum, line) => {
                                            const product = products.find(p => p.id === line.productId);
                                            return sum + (product ? Number(product.price) * (line.quantity || 0) : 0);
                                        }, 0)).toFixed(2)}
                                        InputProps={{readOnly: true, disabled: true}}
                                        sx={{width: 120}}
                                    />
                                </Grid>
                            </Grid>
                            <Grid container spacing={2}>
                                <Grid>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        sx={{backgroundColor: theme.palette.custom.invoices}}
                                        disabled={loadError}
                                    >
                                        {editingId !== null ? t('invoices.form.edit') : t('invoices.form.add')}
                                    </Button>
                                </Grid>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={() => {
                                        resetForm();
                                        setEditingId(null);
                                        setValidationErrors({});
                                        setShouldFocusHousehold(true);
                                    }}
                                    disabled={loadError}
                                >
                                    {t('invoices.form.clear')}
                                </Button>
                                <Grid>

                                </Grid>
                            </Grid>
                        </form>
                    </Paper>
                </Box>

                <Box sx={{mx: 'auto', mt: 2}}>
                    <EnhancedTable header={t('invoices.table.header.title')} columns={columns}
                                   rows={toInvoiceLines()}
                                   initialOrderBy={'invoiceNumber'} initialOrder={Order.DESCENDING}
                                   canEdit={(invoiceId) => {
                                       return getInvoice(invoiceId).status === INVOICE_STATUS_CREATED;
                                   }}
                                   onEdit={invoiceId => {
                                       const invoice = invoices.find(i => i.id === invoiceId);
                                       setFormData(invoice);
                                       setEditingId(invoice.id); // TODO: Use ref?
                                       setShouldFocusHousehold(true); // TODO: Use ref?
                                   }}
                                   canDelete={(invoiceId) => {
                                       return getInvoice(invoiceId).status === INVOICE_STATUS_CREATED;
                                   }}
                                   onDelete={invoiceId => {
                                   }}
                                   canShowDoc={(invoiceId) => {
                                       return getInvoice(invoiceId).status !== INVOICE_STATUS_CREATED;
                                   }}
                                   onShowDoc={(invoiceId) => {
                                       fetchPdfDocument(getInvoice(invoiceId).id, () => {
                                           setErrorDialog({open: true, messageKey: 'invoices.error.document'})
                                       }).then(url => setPdfDocumentUrl(url))
                                   }}/>
                </Box>
            </Container>

            <PdfDialog titleKey={'invoices.document_dialog.title'} pdfDocumentUrl={pdfDocumentUrl}
                       onClose={() => setPdfDocumentUrl(null)}/>

            <Dialog open={errorDialog.open}>
                <DialogTitle>{t('common.error.title')}</DialogTitle>
                <DialogContent>
                    <Typography>{errorDialog.messageKey ? t(errorDialog.messageKey) : ''}</Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setErrorDialog({open: false, messageKeyy: null})}>{t('buttons.close')}</Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    )
}

export default Invoices2;
