import React, {useContext, useEffect, useRef, useState} from 'react';
import {Box, Button, CircularProgress, Container, Grid, IconButton, Paper, TextField, Typography,} from '@mui/material';
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import SearchableSelect from '../components/SearchableSelect';
import TagControl from '../components/TagControl';
import EnhancedTable, {Align, CellType, Order} from "../components/EnhancedTable";
import {SettingsContext} from '../settings/SettingsContext';
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {dateAddDays} from '../utils/dateUtils'
import useHouseholds from "../api/household";
import useProducts from "../api/product";
import {DatePicker} from "@mui/x-date-pickers/DatePicker";
import {getLocale, toLocalizedCurrency} from "../utils/localUtils";
import {focusItem} from "../utils/domUtil";
import {handleAddToArray, handleRemoveFromArray, handleReplaceArray, handleUpdateArray} from "../utils/stateUtils";
import Checkbox from '@mui/material/Checkbox';
import {generateInvoices} from "../api/invoice";
import SpinnerButton from "../components/SpinnerButton";
import ErrorDialog from "../components/ErrorDialog";
import RequiredLabel from "../components/RequiredLabel";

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
function GenerateInvoice() {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const {settings, loading: loadingSettings} = useContext(SettingsContext);

    const initialFormState = {
        dueDate: dateAddDays(settings.defaultDueDays),
        tags: [],
        invoiceLines: [initialInvoiceLine],
        totalPrice: 0,
        householdIds: [],
        sendEmail: false,
    };

    // To slow when having this in 'formState', since typing requires a fast state
    const initialEmail = {
        subject: settings.defaultEmailSubject,
        text: settings.defaultEmailText,
    };

    const [formData, setFormData] = useState(initialFormState);
    const [email, setEmail] = useState(initialEmail);

    const [submitting, setSubmitting] = useState(false);
    const [clearSelected, setClearSelected] = useState(false);
    const [errors, setErrors] = useState({});
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: null});

    const dueDateInputRef = useRef(null)
    const [shouldFocusDueDate, setShouldFocusDueDate] = useState(true);
    const productInputRefs = useRef([]);
    const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

    const products = useProducts(true);
    const households = useHouseholds(true);

    const loading = loadingSettings || !products?.list || !households?.list
    const loadError = (products && !products.ok) || (households && !households.ok)
    const disabled = loading || loadError || submitting;

    useEffect(() => {
        if (shouldFocusDueDate) {
            focusItem(dueDateInputRef);
            setShouldFocusDueDate(false);
        } else if (shouldFocusProduct && productInputRefs.current[0]) {
            productInputRefs.current[productInputRefs.current.length - 1].focus();
            setShouldFocusProduct(false)
        }
    }, [shouldFocusDueDate, shouldFocusProduct]);

    // Calculate total price for each line and overall total, but only update if total has changed
    useEffect(() => {
        const updatedLines = formData.invoiceLines.map(line => ({
            ...line,
            totalPrice: (getProduct(line.productId)?.price || 0) * (line.quantity || 0),
        }));
        const totalPrice = updatedLines.reduce((sum, line) => sum + line.totalPrice, 0);
        if (totalPrice !== (formData.totalPrice || 0)) {
            setFormData(prev => ({
                ...prev,
                invoiceLines: updatedLines,
                totalPrice,
            }));
        }
    }, [formData.invoiceLines]);

    const getProduct = (id) => {
        return products ? products.list.find(i => i.id === id) : null;
    }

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

    const handleUpdateEmail = (e) => {
        const {name, value} = e.target;
        setEmail(prev => ({
            ...prev,
            [name]: value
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
            newErrors.households = t('generate_invoices.error.household_required');
        }
        if (formData.sendEmail && !email.subject) {
            newErrors.emailSubject = t('generate_invoices.error.email_subject_required');
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({})
        closeErrorDialog();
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
                subject: email.subject,
                text: email.text,
            } : null
        };

        try {
            setSubmitting(true);
            const {ok, invoiceIds} = await generateInvoices(invoice);
            if (ok) {
                // Display the generated invoices
                navigate('/invoices', {state: {ids: invoiceIds}});
            } else {
                setSubmitting(false);
                setErrorDialog({open: true, messageKey: 'generate_invoices.error.generate_failed'});
            }
        } catch (err) {
            setSubmitting(false);
            setErrorDialog({open: true, messageKey: 'generate_invoices.error.generate_failed'});
        }
    };

    const handleClearForm = () => {
        setFormData(initialFormState);
        setEmail(initialEmail);
        setErrors({});
        closeErrorDialog();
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
        return households?.list ? households.list.map(household => ({
            id: household.id,
            householdName: household.name,
            address: household.address,
            zipCode: household.zipCode,
            city: household.city,
            tags: household.tags ? household.tags.map(t => t.name) : []
        })) : []
    }

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: null});
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={getLocale().locale}>
            <Container maxWidth="lg" sx={{mt: 4, mb: 4}}>
                <Box sx={{mx: 'auto', mt: 2}}>
                    <Paper sx={{p: 3}}>
                        <Typography variant="h4"
                                    gutterBottom>{t('generate_invoices.title')}</Typography>
                        {loading && (
                            <CircularProgress
                                size={48}
                                sx={{
                                    color: 'primary.main',
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                }}
                            />
                        )}
                        {loadError && (
                            <Typography color="error" sx={{mb: 0}}>
                                {t('common.error.load_failed')}
                            </Typography>
                        )}
                    </Paper>
                </Box>
                <Box>
                    <form onSubmit={handleSubmit}>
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
                                                    label={RequiredLabel({label: t('generate_invoices.due_date')})}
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
                                                    options={products?.list ? products.list.map(product => ({
                                                        label: product.name,
                                                        value: product.id
                                                    })) : []}
                                                    value={line.productId}
                                                    onChange={val => handleUpdateArray(setFormData, 'invoiceLines', idx, 'productId', val)}
                                                    label={t('generate_invoices.line.product')}
                                                    disabled={disabled}
                                                    error={errors && !!errors[`product-${idx}`]}
                                                    helperText={errors && errors[`product-${idx}`]}
                                                    name={`product-${idx}`}
                                                    inputRef={el => productInputRefs.current[idx] = el}
                                                />
                                            </Grid>
                                            <Grid size={{xs: 4, sm: 2}}>
                                                <TextField label={t('generate_invoices.line.quantity')} type="number"
                                                           value={line.quantity}
                                                           onChange={e => handleUpdateArray(setFormData, 'invoiceLines', idx, 'quantity', e.target.value)}
                                                           inputProps={{min: 1, required: false}} fullWidth
                                                           disabled={disabled}/>
                                            </Grid>
                                            <Grid>
                                                <TextField
                                                    label={t('generate_invoices.line.total_price')}
                                                    value={toLocalizedCurrency(line.totalPrice)}
                                                    InputProps={{readOnly: true, disabled: true}}
                                                    sx={{width: 120}}
                                                />
                                            </Grid>
                                            <Grid>
                                                <IconButton
                                                    onClick={() => handleRemoveFromArray(setFormData, 'invoiceLines', idx)}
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
                                <Grid container spacing={2}
                                      sx={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', mb: 2}}>
                                    <Grid>
                                        <TextField
                                            label={t('generate_invoices.total_price')}
                                            value={toLocalizedCurrency(formData.totalPrice)}
                                            InputProps={{readOnly: true, disabled: true}}
                                            sx={{width: 120}}
                                        />
                                    </Grid>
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
                                                    name={'emailSubject'}
                                                    label={t('generate_invoices.email_subject')}
                                                    type="text"
                                                    value={email.subject}
                                                    onChange={handleUpdateEmail}
                                                    disabled={disabled}
                                                    error={errors && errors.emailSubject}
                                                    helperText={(errors && errors.emailSubject) ? errors.emailSubject : t('generate_invoices.email_subject_help')}
                                                />
                                            </Grid>
                                            <Grid size={{xs: 12, sm: 12}} mt={2}>
                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    minRows={4}
                                                    name={'emailText'}
                                                    label={t('generate_invoices.email_text')}
                                                    type="text"
                                                    value={email.text}
                                                    onChange={handleUpdateEmail}
                                                    disabled={disabled}
                                                    helperText={t('generate_invoices.email_text_help')}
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
                                               initialOrderBy={'householdName'}
                                               initialOrder={Order.ASCENDING}
                                               disabled={disabled}
                                               isRowSelectable={true}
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

                <ErrorDialog errorKey={errorDialog.messageKey}
                             openDialog={errorDialog.open}
                             onClose={closeErrorDialog}/>
            </Container>
        </LocalizationProvider>
    );
}

export default GenerateInvoice;
