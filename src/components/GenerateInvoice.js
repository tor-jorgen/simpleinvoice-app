import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Button,
    Container,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    TextField,
    Typography,
} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {addDays, format} from 'date-fns';
import {red} from '@mui/material/colors';
import {useTranslation} from 'react-i18next';
import SearchableSelect from './SearchableSelect';
import TagControl from "./TagControl";
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {API_BASE_URL} from "./Const";

const columns = [
    {
        id: 'checkbox',
        type: CellType.CHECKBOX,
        disablePadding: false,
        label: '',
        align: Align.NONE,
        filterable: false,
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
        id: 'zipCode',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.zip_code',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'city',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'invoices.table.city',
        align: Align.LEFT,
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
];

// Helper for red dot
const RedDot = () => (
    <span style={{color: red[500], marginLeft: 2, fontWeight: 'bold'}}>*</span>
);

function GenerateInvoice() {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [households, setHouseholds] = useState([]);
    const [checkedHouseholds, setCheckedHouseholds] = useState([]);
    const [invoiceLines, setInvoiceLines] = useState([]);
    const [dueDate, setDueDate] = useState('');
    const [defaultDueDays, setDefaultDueDays] = useState(30);
    const [selectedTags, setSelectedTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [loadError, setLoadError] = useState("");
    const [status, setStatus] = useState('CREATED');
    const [allSelected, setAllSelected] = useState(false);

    // --- Product Input Refs for Focus Management ---
    const productInputRefs = useRef([]);
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    // Fetch config, products, households
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setLoadError("");
            try {
                // Simulate config fetch from localStorage (as in Settings.js)
                const dueDays = parseInt(localStorage.getItem('defaultDueDays'), 10) || 30;
                setDefaultDueDays(dueDays);
                // Fetch products (active only)
                const productRes = await fetch(`${API_BASE_URL}/products?active_only=true`);
                if (!productRes.ok) throw new Error('Failed to fetch products');
                const productData = await productRes.json();
                let arr = [];
                if (productData && Array.isArray(productData.products)) {
                    arr = productData.products;
                } else if (Array.isArray(productData)) {
                    arr = productData;
                }
                setProducts(Array.isArray(arr) ? arr : []);
                // Fetch households (active only)
                const hhRes = await fetch(`${API_BASE_URL}/households?active_only=true`);
                if (!hhRes.ok) throw new Error('Failed to fetch households');
                const hhData = await hhRes.json();
                let hhArr = [];
                if (hhData && Array.isArray(hhData.households)) {
                    hhArr = hhData.households.map(hh => ({
                        id: hh.id,
                        name: hh.name,
                        address: hh.address,
                        zipCode: hh.zip_code,
                        city: hh.city,
                        country: hh.country,
                        persons: (hh.persons || []).map(person => ({
                            id: person.id,
                            firstName: person.first_name,
                            lastName: person.last_name,
                            email: person.email_address,
                            phone: person.phone_number,
                        })),
                        tags: (hh.tags || []).map(tag => ({
                            id: tag.id,
                            name: tag.name,
                        })),
                    }));
                }
                setHouseholds(Array.isArray(hhArr) ? hhArr : []);
                setLoading(false);
                // Set default due date
                const today = new Date();
                setDueDate(format(addDays(today, dueDays), 'yyyy-MM-dd'));
            } catch (err) {
                setLoading(false);
                setLoadError(t('generate_invoice.load_error', 'Failed to load data from server. Please check your connection or try again later.'));
            }
        }

        fetchData();
    }, []);

    useEffect(() => {
        if (!invoiceLines || invoiceLines.length === 0) {
            setInvoiceLines([
                {id: Math.random().toString(36).substring(2, 12), productId: '', quantity: 1, totalPrice: 0}
            ]);
        }
    }, []);

    useEffect(() => {
        setShouldFocusProduct(true);
    }, []);

    useEffect(() => {
        if (shouldFocusProduct && productInputRefs.current[0]) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    productInputRefs.current[0]?.focus();
                    setShouldFocusProduct(false);
                });
            });
        }
    }, [shouldFocusProduct, invoiceLines.length]);

    const handleAddLine = () => {
        setInvoiceLines([
            ...invoiceLines,
            {id: Math.random().toString(36).substring(2, 12), productId: '', quantity: 1, totalPrice: 0},
        ]);
        setTimeout(() => {
            const lastIdx = invoiceLines.length;
            const input = productInputRefs.current[lastIdx];
            if (input) {
                input.focus();
                if (input.setSelectionRange) {
                    input.setSelectionRange(0, 0);
                }
            }
        }, 0);
    };

    const handleDeleteLine = (id) => {
        setInvoiceLines(invoiceLines.filter((line) => line.id !== id));
    };

    const handleLineChange = (id, field, value) => {
        setInvoiceLines((prev) =>
            prev.map((line) => {
                if (line.id !== id) return line;
                let updated = {...line, [field]: value};
                if (field === 'productId' || field === 'quantity') {
                    const product = products.find((p) => p.id === (field === 'productId' ? value : line.productId));
                    const qty = field === 'quantity' ? value : line.quantity;
                    updated.totalPrice = product ? product.price * qty : 0;
                }
                return updated;
            })
        );
    };

    const handleHouseholdCheck = (id) => {
        setCheckedHouseholds((prev) =>
            prev.includes(id) ? prev.filter((hid) => hid !== id) : [...prev, id]
        );
    };

    function handleAllHouseholdChecked() {
        if (!allSelected) {
            // Select all households
            setCheckedHouseholds(households.map(hh => hh.id));
        } else {
            // Deselect all households
            setCheckedHouseholds([]);
        }
        setAllSelected(!allSelected);
    }

    const handleDueDateChange = (e) => {
        setDueDate(e.target.value);
    };

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
    };

    const validate = () => {
        const newErrors = {};
        if (!dueDate) newErrors.dueDate = t('generate_invoice.due_date_required', 'Due date is required.');
        if (!invoiceLines || invoiceLines.length === 0) newErrors.invoiceLines = t('generate_invoice.at_least_one_line_required', 'At least one invoice line is required.');
        invoiceLines.forEach((line, idx) => {
            if (!line.productId) newErrors[`product-${idx}`] = t('generate_invoice.product_required', 'Product is required.');
            if (!line.quantity || Number(line.quantity) < 1) newErrors[`quantity-${idx}`] = t('generate_invoice.quantity_required', 'Quantity is required.');
        });
        if (!checkedHouseholds || checkedHouseholds.length === 0) {
            newErrors.households = t('generate_invoice.at_least_one_household_required', 'At least one household must be selected.');
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError("");
        if (!validate()) return;
        // Prepare invoice data for POST
        const invoice = {
            status: status,
            due_date: dueDate,
            total_price: invoiceLines.reduce((acc, line) => acc + line.totalPrice, 0),
            currency: 'EUR',
            invoice_lines: invoiceLines.map((line, index) => ({
                line_number: index + 1,
                product_id: line.productId,
                quantity: line.quantity,
                total_price: line.totalPrice,
                currency: 'EUR'
            })),
            household_ids: checkedHouseholds,
            tags: selectedTags,
        };
        try {
            // POST to backend
            const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
                body: JSON.stringify(invoice),
            });
            if (!response.ok) {
                let errorText = '';
                try {
                    errorText = await response.text();
                } catch (e) {
                }
                setSubmitError(t('generate_invoice.generate_invoice_error', 'Failed to generate invoices. Server unavailable.') + (errorText ? ` (${errorText})` : ''));
            } else {
                const generatedInvoices = await response.json();
                // After successful submission, focus product on the first line
                setTimeout(() => {
                    const input = productInputRefs.current[0];
                    if (input) {
                        input.focus();
                        if (input.setSelectionRange) {
                            input.setSelectionRange(0, 0);
                        }
                    }
                }, 0);
                let ids = generatedInvoices.invoice_ids
                console.log('Response: ', ids)
                // Display the generated invoices
                navigate('/invoices', {state: {ids}});
            }
        } catch (err) {
            setSubmitError(t('common.server_unavailable', 'Server unavailable. Please try again later.'));
        }
    };

    // --- CLEAR FORM FUNCTION ---
    const handleClearForm = () => {
        setInvoiceLines([{id: Math.random().toString(36).substring(2, 12), productId: '', quantity: 1, totalPrice: 0}]);
        setCheckedHouseholds([]);
        setDueDate(format(addDays(new Date(), defaultDueDays), 'yyyy-MM-dd'));
        setStatus('CREATED');
        setErrors({});
        setSubmitError("");
        setAllSelected(false)
        setTimeout(() => {
            const input = productInputRefs.current[0];
            if (input) {
                input.focus();
                if (input.setSelectionRange) {
                    input.setSelectionRange(0, 0);
                }
            }
        }, 0);
    };

    const handleClearLastLine = () => {
        if (invoiceLines.length > 0) {
            const lastIdx = invoiceLines.length - 1;
            const lastLine = invoiceLines[lastIdx];
            setInvoiceLines(invoiceLines.map((line, idx) => idx === lastIdx ? {
                id: line.id,
                productId: '',
                quantity: 1,
                totalPrice: 0
            } : line));
            setTimeout(() => {
                const input = productInputRefs.current[lastIdx];
                if (input) {
                    input.focus();
                    if (input.setSelectionRange) {
                        input.setSelectionRange(0, 0);
                    }
                }
            }, 0);
        }
    };

    const handleTagsChanged = (event) => {
        setSelectedTags(event.target.value);
    };

    const toHouseholdLines = () => {
        return households.map(household => {
            return {
                id: household.id,
                householdName: household.name,
                address: household.address,
                zipCode: household.zipCode,
                city: household.city,
                tags: household.tags ? household.tags.map(t => t.name) : []
            }
        })
    }

    // Add a derived state to track if the server is unavailable
    const serverUnavailable = !!loadError;

    return (
        <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
            <Box sx={{mx: 'auto', mt: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('generate_invoice.title', 'Generate Invoice')}</Typography>
                    {loadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>
            <Box sx={{mx: 'auto', mt: 2}}>
                <Paper sx={{
                    p: 4,
                    mx: 'auto',
                    mt: 2,
                    opacity: serverUnavailable ? 0.5 : 1,
                    pointerEvents: serverUnavailable ? 'none' : 'auto'
                }}>
                    {submitError && (
                        <Typography color="error" sx={{mb: 2}}>
                            {submitError}
                        </Typography>
                    )}
                    <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                        {t('generate_invoice.details', 'Invoice Details')}
                    </Typography>
                    <form autoComplete="off" onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth margin="normal">
                                    <InputLabel>{t('generate_invoice.status', 'Status')}</InputLabel>
                                    <Select
                                        value={status}
                                        label={t('generate_invoice.status', 'Status')}
                                        onChange={handleStatusChange}
                                    >
                                        <MenuItem value="CREATED">{t('invoices.status.created', 'Created')}</MenuItem>
                                        <MenuItem value="SENT">{t('invoices.status.sent', 'Sent')}</MenuItem>
                                        <MenuItem value="PAID">{t('invoices.status.paid', 'Paid')}</MenuItem>
                                        <MenuItem
                                            value="CANCELLED">{t('invoices.status.cancelled', 'Cancelled')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label={<span>{t('generate_invoice.due', 'Due Date')}<RedDot/></span>}
                                           type="date"
                                           value={dueDate ? format(new Date(dueDate), 'yyyy-MM-dd') : ''}
                                           onChange={handleDueDateChange} fullWidth margin="normal"
                                           InputLabelProps={{shrink: true}} inputProps={{required: false}}
                                           disabled={serverUnavailable}/>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TagControl sx={{minWidth: 374}} disabled={serverUnavailable}
                                            label={t('generate_invoice.tags', 'Tags')}
                                            selectedTags={selectedTags} onChange={handleTagsChanged}/>
                            </Grid>

                        </Grid>
                        <Box mt={3}>
                            <Typography variant="h6" sx={{mb: 2}}>
                                {t('generate_invoice.lines', 'Invoice Lines')}
                            </Typography>
                            {(invoiceLines && invoiceLines.length > 0 ? invoiceLines : [{
                                id: 'dummy',
                                productId: '',
                                quantity: 1
                            }]).map((line, idx) => (
                                <Grid container spacing={2} alignItems="center" key={line.id || idx} sx={{mb: 2}}>
                                    <Grid item sx={{flex: 2, minWidth: 200}}>
                                        <SearchableSelect
                                            options={products.map(product => ({
                                                label: product.name,
                                                value: product.id
                                            }))}
                                            value={line.productId}
                                            onChange={val => handleLineChange(line.id, 'productId', val)}
                                            label={t('generate_invoice.product', 'Product')}
                                            disabled={serverUnavailable}
                                            error={!!errors[`product-${idx}`]}
                                            helperText={errors[`product-${idx}`]}
                                            name={`product-${idx}`}
                                            inputRef={el => productInputRefs.current[idx] = el}
                                        />
                                    </Grid>
                                    <Grid item sx={{flex: 1, minWidth: 120}}>
                                        <TextField label={t('generate_invoice.quantity', 'Quantity')} type="number"
                                                   value={line.quantity}
                                                   onChange={e => handleLineChange(line.id, 'quantity', e.target.value)}
                                                   inputProps={{min: 1, required: false}} fullWidth
                                                   disabled={serverUnavailable}/>
                                    </Grid>
                                    <Grid item>
                                        <IconButton onClick={() => handleDeleteLine(line.id)} color="error"
                                                    disabled={serverUnavailable}>
                                            <DeleteIcon/>
                                        </IconButton>
                                    </Grid>
                                </Grid>
                            ))}
                            <Button variant="outlined" onClick={handleAddLine} sx={{mt: 1, mr: 1}}
                                    disabled={serverUnavailable}>
                                <AddIcon/> {t('generate_invoice.add_line', 'Add Line')}
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                onClick={handleClearLastLine}
                                sx={{mt: 1}}
                                disabled={serverUnavailable || invoiceLines.length === 0}
                            >
                                {t('generate_invoice.clear_last_line', 'Clear Last Line')}
                            </Button>
                        </Box>
                    </form>
                </Paper>
            </Box>
            <Box sx={{mx: 'auto', mt: 2}}>
                <Box sx={{mx: 'auto', mt: 2}}>
                    <EnhancedTable header={t('invoices.table.header.title')} columns={columns}
                                   rows={toHouseholdLines()}
                                   initialOrderBy={'householdName'} initialOrder={Order.ASCENDING}
                                   canEdit={_ => {
                                       return false;
                                   }}
                                   onEdit={_ => {
                                   }}
                                   canDelete={_ => {
                                   }}
                                   onDelete={_ => {
                                   }}
                                   canShowDoc={_ => {
                                       return false;
                                   }}
                                   onShowDoc={_ => {
                                   }}/>
                    {errors.households && (
                        <Typography color="error" sx={{mt: 1}}>
                            {errors.households}
                        </Typography>
                    )}
                </Box>
                <Box sx={{display: 'flex', justifyContent: 'flex-start', gap: 2, mt: 3}}>
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={serverUnavailable}
                    >
                        {t('generate_invoice.generate', 'Generate')}
                    </Button>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={handleClearForm}
                        disabled={serverUnavailable}
                    >
                        {t('generate_invoice.clear', 'Clear')}
                    </Button>
                </Box>
            </Box>
        </Container>
    )
        ;
}

export default GenerateInvoice;
