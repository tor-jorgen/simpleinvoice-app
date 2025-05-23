import React, {useContext, useEffect, useRef, useState} from 'react';
import {Box, Button, Container, Grid, IconButton, Paper, TextField, Typography,} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {red} from '@mui/material/colors';
import {useTranslation} from 'react-i18next';
import SearchableSelect from './SearchableSelect';
import TagControl from './TagControl';
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {API_BASE_URL} from "./Const";
import SelectStatus from './SelectStatus';
import Status from '../model/Status';
import {SettingsContext} from '../settings/SettingsContext';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {dateAddDaysAndToString} from '../utils/dateUtils'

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
        label: 'generate_invoices.table.household',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'address',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'generate_invoices.table.address',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'zipCode',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'generate_invoices.table.zip_code',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'city',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'generate_invoices.table.city',
        align: Align.LEFT,
        filterable: true,
    },
    {
        id: 'tags',
        type: CellType.TEXT,
        disablePadding: false,
        label: 'generate_invoices.table.tags',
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
    const {settings, loading: loadingSettings} = useContext(SettingsContext);

    const [products, setProducts] = useState([]);
    const [households, setHouseholds] = useState([]);
    const [checkedHouseholds, setCheckedHouseholds] = useState([]);
    const [invoiceLines, setInvoiceLines] = useState([]);
    const [dueDate, setDueDate] = useState(dateAddDaysAndToString(settings.defaultDueDays));
    const [selectedTags, setSelectedTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [loadError, setLoadError] = useState("");
    const [status, setStatus] = useState('CREATED');

    // --- Product Input Refs for Focus Management ---
    const productInputRefs = useRef([]);
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    // Fetch config, products, households
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setLoadError("");
            try {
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
            } catch (err) {
                setLoading(false);
                setLoadError(t('common.error.load_failed'));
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

    const handleDueDateChange = (e) => {
        setDueDate(e.target.value);
    };

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
    };

    const validate = () => {
        const newErrors = {};
        if (!dueDate) newErrors.dueDate = t('generate_invoices.error.due_date_required');
        if (!invoiceLines || invoiceLines.length === 0) newErrors.invoiceLines = t('generate_invoices.error.line_required');
        invoiceLines.forEach((line, idx) => {
            if (!line.productId) newErrors[`product-${idx}`] = t('generate_invoices.error.product_required');
            if (!line.quantity || Number(line.quantity) < 1) newErrors[`quantity-${idx}`] = t('generate_invoices.error.quantity_required');
        });
        if (!checkedHouseholds || checkedHouseholds.length === 0) {
            newErrors.households = t('generate_invoices.error.household_required');
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        console.log('handleSubmit')
        e.preventDefault();
        setErrors({})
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
                setSubmitError(t('generate_invoices.error.generate_failed') + (errorText ? ` (${errorText})` : ''));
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
                navigate('/invoices2', {state: {ids}});
            }
        } catch (err) {
            setSubmitError(t('common.error.server_unavailable'));
        }
    };

    // --- CLEAR FORM FUNCTION ---
    const handleClearForm = () => {
        setInvoiceLines([{id: Math.random().toString(36).substring(2, 12), productId: '', quantity: 1, totalPrice: 0}]);
        setCheckedHouseholds([]);
        setDueDate(dateAddDaysAndToString(settings.defaultDueDays));
        setStatus('CREATED');
        setErrors({});
        setSubmitError("");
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

    if (loadingSettings || loading) return <Typography>{t('settings.loading', 'Loading...')}</Typography>;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
                <Box sx={{mx: 'auto', mt: 2}}>
                    <Paper sx={{p: 3}}>
                        <Typography variant="h4"
                                    gutterBottom>{t('generate_invoices.title')}</Typography>
                        {loadError && (
                            <Typography color="error" sx={{mb: 0}}>
                                {t('common.error.load_failed')}
                            </Typography>
                        )}
                        {submitError && (
                            <Typography color="error" sx={{mb: 2}}>
                                {submitError}
                            </Typography>
                        )}
                    </Paper>
                </Box>
                <Box>
                    <form autoComplete="off" onSubmit={handleSubmit}>
                        <Box sx={{mx: 'auto'}}>
                            <Paper sx={{
                                p: 4,
                                mx: 'auto',
                                mt: 2,
                                opacity: serverUnavailable ? 0.5 : 1,
                                pointerEvents: serverUnavailable ? 'none' : 'auto'
                            }}>
                                <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                                    {t('generate_invoices.details')}
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <SelectStatus current={status} selectable={[Status.CREATED]}
                                                      onChange={handleStatusChange}></SelectStatus>
                                    </Grid>
                                    <Grid size={{xs: 4, sm: 2}}>
                                        <TextField label={<span>{t('generate_invoices.due_date')}<RedDot/></span>}
                                                   type="date"
                                                   value={dueDate ? dueDate : ''}
                                                   onChange={handleDueDateChange} fullWidth margin="normal"
                                                   InputLabelProps={{shrink: true}} inputProps={{required: false}}
                                                   disabled={serverUnavailable}/>
                                    </Grid>
                                    <Grid size={{xs: 10, sm: 6}}>
                                        <TagControl disabled={serverUnavailable}
                                                    label={t('generate_invoices.tags')}
                                                    selectedTags={selectedTags} onChange={handleTagsChanged}/>
                                    </Grid>

                                </Grid>
                                <Box mt={3}>
                                    <Typography variant="h6" sx={{mb: 2}}>
                                        {t('generate_invoices.invoice_lines')}
                                    </Typography>
                                    {(invoiceLines && invoiceLines.length > 0 ? invoiceLines : [{
                                        id: 'dummy',
                                        productId: '',
                                        quantity: 1
                                    }]).map((line, idx) => (
                                        <Grid container spacing={2} alignItems="center" key={line.id || idx}
                                              sx={{mb: 2}}>
                                            <Grid size={{xs: 10, sm: 6}}>
                                                <SearchableSelect
                                                    options={products.map(product => ({
                                                        label: product.name,
                                                        value: product.id
                                                    }))}
                                                    value={line.productId}
                                                    onChange={val => handleLineChange(line.id, 'productId', val)}
                                                    label={t('generate_invoices.product')}
                                                    disabled={serverUnavailable}
                                                    error={errors && !!errors[`product-${idx}`]}
                                                    helperText={errors && errors[`product-${idx}`]}
                                                    name={`product-${idx}`}
                                                    inputRef={el => productInputRefs.current[idx] = el}
                                                />
                                            </Grid>
                                            <Grid size={{xs: 4, sm: 2}}>
                                                <TextField label={t('generate_invoices.quantity')} type="number"
                                                           value={line.quantity}
                                                           onChange={e => handleLineChange(line.id, 'quantity', e.target.value)}
                                                           inputProps={{min: 1, required: false}} fullWidth
                                                           disabled={serverUnavailable}/>
                                            </Grid>
                                            <Grid>
                                                <IconButton onClick={() => handleDeleteLine(line.id)} color="error"
                                                            disabled={serverUnavailable}>
                                                    <DeleteIcon/>
                                                </IconButton>
                                            </Grid>
                                        </Grid>
                                    ))}
                                    <Button variant="outlined" onClick={handleAddLine} sx={{mt: 1, mr: 1}}
                                            disabled={serverUnavailable}>
                                        <AddIcon/> {t('generate_invoices.add_invoice_line')}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        onClick={handleClearLastLine}
                                        sx={{mt: 1}}
                                        disabled={serverUnavailable || invoiceLines.length === 0}
                                    >
                                        {t('generate_invoices.clear_last_invoice_line')}
                                    </Button>
                                </Box>
                            </Paper>
                        </Box>
                        <Box sx={{mx: 'auto', mt: 2}}>
                            <Box sx={{mx: 'auto', mt: 2}}>
                                <EnhancedTable header={t('generate_invoices.table.title')}
                                               error={errors && errors.households}
                                               columns={columns}
                                               rows={toHouseholdLines()}
                                               initialOrderBy={'householdName'} initialOrder={Order.ASCENDING}
                                               canDeleteInHeader={false}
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
                                               }}
                                               onSelected={selected => {
                                                   setCheckedHouseholds(selected)
                                               }}/>
                                {Object.keys(errors).length > 0 && (
                                    <Typography color="error" sx={{mt: 1}}>
                                        {t('generate_invoices.error.missing_required_fields')}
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
                                    {t('generate_invoices.generate')}
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={handleClearForm}
                                    disabled={serverUnavailable}
                                >
                                    {t('buttons.clear')}
                                </Button>
                            </Box>
                        </Box>
                    </form>
                </Box>
            </Container>
        </LocalizationProvider>
    );
}

export default GenerateInvoice;
