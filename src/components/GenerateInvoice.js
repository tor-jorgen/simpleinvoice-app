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
import Status from '../model/Status';
import {SettingsContext} from '../settings/SettingsContext';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {dateAddDays} from '../utils/dateUtils'
import getHouseholds from "../api/household";
import getProducts from "../api/product";
import {DatePicker} from "@mui/x-date-pickers/DatePicker";
import {getLocale} from "../utils/localUtils";
import {focusItem} from "../utils/domUtil";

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

const initialInvoiceLine = {productId: '', quantity: 1, totalPrice: 0};

// Helper for red dot
const RedDot = () => (
    <span style={{color: red[500], marginLeft: 2, fontWeight: 'bold'}}>*</span>
);

function GenerateInvoice() {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const {settings, loading: loadingSettings} = useContext(SettingsContext);

    const initialFormState = {
        dueDate: dateAddDays(settings.defaultDueDays),
        tags: [],
        invoiceLines: [initialInvoiceLine],
        householdIds: [],
        emailTitle: '',
        emailText: ''
    };

    const [products, setProducts] = useState([]);
    const [households, setHouseholds] = useState([]);
    const [formData, setFormData] = useState(initialFormState);

    // const [checkedHouseholds, setCheckedHouseholds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [loadError, setLoadError] = useState("");

    const dueDateInputRef = useRef(null)
    const [shouldFocusDueDate, setShouldFocusDueDate] = useState(true);
    const productInputRefs = useRef([]);
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    useEffect(() => {
        setLoading(true);
        setLoadError('');
        Promise.all([getHouseholds(true), getProducts(true)])
            .then(([households, products]) => {
                setHouseholds(households);
                setProducts(products);
                setLoading(false);
            })
            .catch(() => setLoadError(t('common.error.load_failed')));
    }, []);

    useEffect(() => {
        if (shouldFocusDueDate) {
            focusItem(dueDateInputRef);
            setShouldFocusDueDate(false);
        } else if (shouldFocusProduct && productInputRefs.current[0]) {
            productInputRefs.current[productInputRefs.current.length - 1].focus();
            setShouldFocusProduct(false)
        }
    }, [shouldFocusDueDate, shouldFocusProduct]);

    const handleUpdateInvoice = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddToArray = (array, line) => {
        setFormData(prev => ({
            ...prev,
            [array]: [...prev[array], {...line}]
        }));
        setShouldFocusProduct(true);
    };

    const handleUpdateArray = (array, field, index, value) => {
        const newlines = [...formData[array]];
        newlines[index] = {
            ...newlines[index],
            [field]: value
        };
        setFormData(prev => ({
            ...prev,
            [array]: newlines
        }));
    };

    const handleReplaceArray = (array, values) => {
        setFormData(prev => ({
            ...prev,
            [array]: values
        }));
    };

    const handleRemoveFromArray = (array, index) => {
        setFormData(prev => ({
            ...prev,
            [array]: prev[array].filter((_, i) => i !== index)
        }));
    };
    // const handleAddInvoiceLine = () => {
    //     setFormData(prev => ({
    //         ...prev,
    //         invoiceLines: [...prev.invoiceLines, {...initialLine}]
    //     }));
    //     setShouldFocusProduct(true);
    // };
    //
    // const handleUpdateInvoiceLine = (index, field, value) => {
    //     const newlines = [...formData.invoiceLines];
    //     newlines[index] = {
    //         ...newlines[index],
    //         [field]: value
    //     };
    //     setFormData(prev => ({
    //         ...prev,
    //         invoiceLines: newlines
    //     }));
    // };
    //
    // const handleRemoveLine = (index) => {
    //     setFormData(prev => ({
    //         ...prev,
    //         invoiceLines: prev.invoiceLines.filter((_, i) => i !== index)
    //     }));
    // };

    const validate = () => {
        const newErrors = {};
        if (!formData.dueDate) {
            newErrors.dueDate = t('generate_invoices.error.due_date_required');
        }
        if (!formData.invoiceLines || formData.invoiceLines.length === 0) newErrors.invoiceLines = t('generate_invoices.error.line_required');
        formData.invoiceLines.forEach((line, idx) => {
            if (!line.productId) newErrors[`product-${idx}`] = t('generate_invoices.error.product_required');
            if (!line.quantity || Number(line.quantity) < 1) newErrors[`quantity-${idx}`] = t('generate_invoices.error.quantity_required');
        });
        if (!formData.householdIds || formData.householdIds.length === 0) {
            newErrors.householdIds = t('generate_invoices.error.household_required');
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        console.log('handleSubmit')
        e.preventDefault();
        setErrors({})
        setSubmitError('');
        if (!validate()) return;

        // Prepare invoice data for POST
        const invoice = {
            status: Status.CREATED,
            due_date: formData.dueDate.toISOString(),
            total_price: formData.invoiceLines.reduce((acc, line) => acc + line.totalPrice, 0),
            currency: 'EUR',
            invoice_lines: formData.invoiceLines.map((line, index) => ({
                line_number: index + 1,
                product_id: line.productId,
                quantity: line.quantity,
                total_price: line.totalPrice,
                currency: 'EUR'
            })),
            household_ids: formData.householdIds,
            tags: formData.tags,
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
        setFormData(initialFormState);
        // setCheckedHouseholds([]);
        // setInvoiceLines([initialLine]);
        // setDueDate(dateAddDays(settings.defaultDueDays));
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

    const handleClearLastInvoiceLine = () => {
        if (formData.invoiceLines.length > 0) {
            const lastIdx = formData.invoiceLines.length - 1;
            handleRemoveFromArray('invoiceLines', lastIdx);
            handleAddToArray('invoiceLines', initialInvoiceLine)
            setShouldFocusProduct(true);
        }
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

    if (loadingSettings || loading) return <Typography>{t('common.loading')}</Typography>;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={getLocale().locale}>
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
                        <Grid sx={{mx: 'auto'}}>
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
                                        <DatePicker fullWidth margin="normal"
                                                    label={<span>{t('generate_invoices.due_date')}<RedDot/></span>}
                                                    value={formData.dueDate}
                                                    onChange={handleUpdateInvoice}
                                                    disabled={!!loadError}
                                                    slotProps={{
                                                        textField: {
                                                            fullWidth: true,
                                                            margin: 'normal',
                                                            error: errors && errors.dueDate,
                                                            helperText: errors && errors.dueDate,
                                                            disabled: !!loadError,
                                                            inputRef: dueDateInputRef
                                                        }
                                                    }}
                                            // inputRef={n => dueDateInputRef.current = n}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 10, sm: 6}}>
                                        <TagControl disabled={serverUnavailable}
                                                    label={t('generate_invoices.tags')}
                                                    selectedTags={formData.tags}
                                                    onChange={e => handleReplaceArray('tags', e.target.value)}/>
                                    </Grid>

                                </Grid>
                                <Grid mt={2}>
                                    <Typography variant="h6" sx={{mb: 2}}>
                                        {t('generate_invoices.invoice_lines')}
                                    </Typography>
                                    {(formData.invoiceLines && formData.invoiceLines.length > 0 ? formData.invoiceLines : [{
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
                                                    onChange={val => handleUpdateArray('invoiceLines', 'productId', idx, val)}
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
                                                           onChange={e => handleUpdateArray('invoiceLines', 'quantity', idx, e.target.value)}
                                                           inputProps={{min: 1, required: false}} fullWidth
                                                           disabled={serverUnavailable}/>
                                            </Grid>
                                            <Grid>
                                                <IconButton onClick={() => handleRemoveFromArray('invoiceLines', idx)}
                                                            color="error"
                                                            disabled={serverUnavailable}>
                                                    <DeleteIcon/>
                                                </IconButton>
                                            </Grid>
                                        </Grid>
                                    ))}
                                    <Button variant="outlined"
                                            onClick={_ => handleAddToArray('invoiceLines', initialInvoiceLine)}
                                            sx={{mt: 1, mr: 1}}
                                            disabled={serverUnavailable}>
                                        <AddIcon/> {t('generate_invoices.add_invoice_line')}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        onClick={handleClearLastInvoiceLine}
                                        sx={{mt: 1}}
                                        disabled={serverUnavailable || formData.invoiceLines.length === 0}
                                    >
                                        {t('generate_invoices.clear_last_invoice_line')}
                                    </Button>
                                </Grid>
                                <Typography variant="h6" sx={{mb: 2, mt: 2}}>
                                    {t('generate_invoices.email_details')}
                                </Typography>
                                <Grid container mt={2}>
                                    <Grid size={{xs: 12, sm: 12}}>
                                        <TextField
                                            fullWidth
                                            label={t('generate_invoices.email_title')}
                                            type="text"
                                            value={formData.emailTitle}
                                            onChange={handleUpdateInvoice}
                                            helperText={t('generate_invoices.email_title_help')}
                                            disabled={!!loadError}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 12, sm: 12}} mt={2}>
                                        <TextField
                                            fullWidth
                                            label={t('generate_invoices.email_text')}
                                            type="text"
                                            value={formData.emailText}
                                            onChange={handleUpdateInvoice}
                                            helperText={t('generate_invoices.email_text_help')}
                                            disabled={!!loadError}
                                        />
                                    </Grid>
                                </Grid>
                            </Paper>
                        </Grid>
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
                                                   handleReplaceArray('householdIds', selected);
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
