import React, {useContext, useEffect, useRef, useState} from 'react';
import {Box, Button, Container, Grid, IconButton, Paper, TextField, Typography,} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {red} from '@mui/material/colors';
import {useTranslation} from 'react-i18next';
import SearchableSelect from './SearchableSelect';
import TagControl from './TagControl';
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import {SettingsContext} from '../settings/SettingsContext';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {dateAddDays} from '../utils/dateUtils'
import getHouseholds from "../api/household";
import getProducts from "../api/product";
import {DatePicker} from "@mui/x-date-pickers/DatePicker";
import {getLocale} from "../utils/localUtils";
import {focusItem} from "../utils/domUtil";
import {handleAddToArray, handleRemoveFromArray, handleReplaceArray, handleUpdateArray} from "../utils/stateUtils";
import Checkbox from '@mui/material/Checkbox';
import {generateInvoices} from "../api/invoice";
import SpinnerButton from "./SpinnerButton";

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
        sendEmail: false,
        emailSubject: '',
        emailText: ''
    };

    const [products, setProducts] = useState([]);
    const [households, setHouseholds] = useState([]);
    const [formData, setFormData] = useState(initialFormState);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [clearSelected, setClearSelected] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [loadError, setLoadError] = useState("");

    const dueDateInputRef = useRef(null)
    const [shouldFocusDueDate, setShouldFocusDueDate] = useState(true);
    const productInputRefs = useRef([]);
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    const disabled = !!loadError || submitting;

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
        const {name, value, type, checked} = e.target;
        let v = null;
        if (type === 'checkbox') {
            v = checked;
        } else {
            v = value;
        }
        setFormData(prev => ({
            ...prev,
            [name]: v
        }));
    };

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
        if (formData.sendEmail && !formData.emailSubject) {
            newErrors.emailSubject = t('generate_invoices.error.email_subject_required');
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
            email: formData.sendEmail ? {
                subject: formData.emailSubject,
                text: formData.emailText,
            } : null
        };
        setSubmitting(true);
        generateInvoices(invoice).then(() => {
            handleClearForm();
        }).catch(() => {
        }).finally(() => {
            // setClearSelected(true);
            setSubmitting(false);
        })

        // try {
        //     // POST to backend
        //     setSubmitting(true);
        //     const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
        //         method: 'POST',
        //         headers: {
        //             'Content-Type': 'application/json',
        //             'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
        //         },
        //         body: JSON.stringify(invoice),
        //     });
        //     if (!response.ok) {
        //         let errorText = '';
        //         try {
        //             errorText = await response.text();
        //         } catch (e) {
        //             console.error('Could not retrieve error text')
        //         }
        //         setSubmitError(t('generate_invoices.error.generate_failed') + (errorText ? ` (${errorText})` : ''));
        //     } else {
        //         const generatedInvoices = await response.json();
        //         focusItem(dueDateInputRef);
        //         let ids = generatedInvoices.invoice_ids
        //         console.log('Response: ', ids)
        //         // Display the generated invoices
        //         navigate('/invoices2', {state: {ids}});
        //     }
        // } catch (err) {
        //     setSubmitError(t('common.error.server_unavailable'));
        // } finally {
        //     setSubmitting(false);
        // }
    };

    const handleClearForm = () => {
        setFormData(initialFormState);
        setErrors({});
        setSubmitError('');
        setShouldFocusDueDate(true);
    };

    const handleClearLastInvoiceLine = () => {
        if (formData.invoiceLines.length > 0) {
            const lastIdx = formData.invoiceLines.length - 1;
            handleRemoveFromArray(setFormData, 'invoiceLines', lastIdx);
            handleAddToArray(setFormData, 'invoiceLines', initialInvoiceLine)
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
                                opacity: disabled ? 0.5 : 1,
                                pointerEvents: disabled ? 'none' : 'auto'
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
                                                    disabled={disabled}
                                                    slotProps={{
                                                        textField: {
                                                            fullWidth: true,
                                                            margin: 'normal',
                                                            error: errors && errors.dueDate,
                                                            helperText: errors && errors.dueDate,
                                                            disabled: disabled,
                                                            inputRef: dueDateInputRef
                                                        }
                                                    }}
                                        />
                                    </Grid>
                                    <Grid size={{xs: 10, sm: 6}}>
                                        <TagControl disabled={disabled}
                                                    label={t('generate_invoices.tags')}
                                                    selectedTags={formData.tags}
                                                    onChange={e => handleReplaceArray(setFormData, 'tags', e.target.value)}/>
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
                                                    onChange={val => handleUpdateArray(formData, setFormData, 'invoiceLines', 'productId', idx, val)}
                                                    label={t('generate_invoices.product')}
                                                    disabled={disabled}
                                                    error={errors && !!errors[`product-${idx}`]}
                                                    helperText={errors && errors[`product-${idx}`]}
                                                    name={`product-${idx}`}
                                                    inputRef={el => productInputRefs.current[idx] = el}
                                                />
                                            </Grid>
                                            <Grid size={{xs: 4, sm: 2}}>
                                                <TextField label={t('generate_invoices.quantity')} type="number"
                                                           value={line.quantity}
                                                           onChange={e => handleUpdateArray(formData, setFormData, 'invoiceLines', 'quantity', idx, e.target.value)}
                                                           inputProps={{min: 1, required: false}} fullWidth
                                                           disabled={disabled}/>
                                            </Grid>
                                            <Grid>
                                                <IconButton
                                                    onClick={() => handleRemoveFromArray(setFormData, 'invoiceLines', idx)}
                                                    color="error"
                                                    disabled={disabled}>
                                                    <DeleteIcon/>
                                                </IconButton>
                                            </Grid>
                                        </Grid>
                                    ))}
                                    <Button variant="outlined"
                                            onClick={_ => handleAddToArray(setFormData, 'invoiceLines', initialInvoiceLine)}
                                            sx={{mt: 1, mr: 1}}
                                            disabled={disabled}>
                                        <AddIcon/> {t('generate_invoices.add_invoice_line')}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        onClick={handleClearLastInvoiceLine}
                                        sx={{mt: 1}}
                                        disabled={disabled || formData.invoiceLines.length === 0}
                                    >
                                        {t('generate_invoices.clear_last_invoice_line')}
                                    </Button>
                                </Grid>

                                <Typography variant="h6" sx={{mb: 2, mt: 2}}>
                                    {t('generate_invoices.email_details')}
                                </Typography>
                                <Grid container mt={2}>
                                    <Grid size={{xs: 12, sm: 12}}>
                                        <Checkbox
                                            name={'sendEmail'}
                                            checked={formData.sendEmail}
                                            onChange={handleUpdateInvoice}
                                            disabled={disabled}
                                            inputProps={{'aria-label': 'controlled'}}
                                        />
                                        <Typography variant="body2" component="label" sx={{ml: 1}}>
                                            {t('generate_invoices.send_email')}
                                        </Typography>
                                    </Grid>
                                    {formData.sendEmail ? (
                                        <>
                                            <Grid size={{xs: 12, sm: 12}}>
                                                <TextField
                                                    fullWidth
                                                    label={t('generate_invoices.email_subject')}
                                                    type="text"
                                                    value={formData.emailSubject}
                                                    onChange={handleUpdateInvoice}
                                                    disabled={disabled || !formData.sendEmail}
                                                    error={errors && errors.emailSubject}
                                                    helperText={(errors && errors.emailSubject) ? errors.emailSubject : t('generate_invoices.email_subject_help')}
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
                                                    disabled={disabled || !formData.sendEmail}
                                                />
                                            </Grid>
                                        </>
                                    ) : (<></>)}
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
                                               disabled={disabled}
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
                                                   handleReplaceArray(setFormData, 'householdIds', selected);
                                               }}
                                               clearSelected={clearSelected}
                                />
                                {Object.keys(errors).length > 0 && (
                                    <Typography color="error" sx={{mt: 1}}>
                                        {t('generate_invoices.error.missing_required_fields')}
                                    </Typography>
                                )}
                            </Box>
                            <Box sx={{display: 'flex', justifyContent: 'flex-start', gap: 2, mt: 3}}>
                                <SpinnerButton name={t('generate_invoices.generate')} busy={submitting}
                                               disabled={disabled}/>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={handleClearForm}
                                    disabled={disabled}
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
