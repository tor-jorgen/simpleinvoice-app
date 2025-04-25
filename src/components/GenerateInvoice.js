import React, {useEffect, useState} from 'react';
import {
    Box,
    Button,
    Checkbox,
    Container,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    List,
    ListItem,
    ListItemText,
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

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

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
    const [lastInvoiceNumber, setLastInvoiceNumber] = useState(0);
    const [defaultDueDays, setDefaultDueDays] = useState(30);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [loadError, setLoadError] = useState("");

    // Fetch config, products, households
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            setLoadError("");
            try {
                // Simulate config fetch from localStorage (as in Settings.js)
                const lastInv = parseInt(localStorage.getItem('lastInvoiceNumber'), 10) || 0;
                const dueDays = parseInt(localStorage.getItem('defaultDueDays'), 10) || 30;
                setLastInvoiceNumber(lastInv);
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
                        }))
                    }));
                } else if (Array.isArray(hhData)) {
                    hhArr = hhData.map(hh => ({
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
                        }))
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

    const today = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const nextInvoiceNumber = lastInvoiceNumber + 1;

    const handleAddLine = () => {
        setInvoiceLines([
            ...invoiceLines,
            {id: Math.random().toString(36).substring(2, 12), productId: '', quantity: 1, totalPrice: 0},
        ]);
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

    const handleDueDateChange = (e) => {
        setDueDate(e.target.value);
    };

    const validate = () => {
        const newErrors = {};
        if (!dueDate) newErrors.dueDate = t('generate_invoice.due_date_required', 'Due date is required.');
        if (!invoiceLines || invoiceLines.length === 0) newErrors.invoiceLines = t('generate_invoice.at_least_one_line_required', 'At least one invoice line is required.');
        invoiceLines.forEach((line, idx) => {
            if (!line.productId) newErrors[`product-${idx}`] = t('generate_invoice.product_required', 'Product is required.');
            if (!line.quantity || Number(line.quantity) < 1) newErrors[`quantity-${idx}`] = t('generate_invoice.quantity_required', 'Quantity is required.');
        });
        if (!checkedHouseholds || checkedHouseholds.length === 0) newErrors.households = t('generate_invoice.at_least_one_household_required', 'At least one household is required.');
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError("");
        if (!validate()) return;
        // Prepare invoice data for POST
        const invoice = {
            invoiceNo: nextInvoiceNumber,
            status: 'CREATED',
            generatedTime: today,
            dueDate,
            invoiceLines: invoiceLines.map(({id, ...rest}) => rest), // hide id, server generates
            households: checkedHouseholds,
        };
        try {
            // POST to backend
            const response = await fetch(`${API_BASE_URL}/invoices`, {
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
                // Update lastInvoiceNumber in localStorage
                localStorage.setItem('lastInvoiceNumber', nextInvoiceNumber.toString());
                navigate('/invoices');
            }
        } catch (err) {
            setSubmitError(t('generate_invoice.server_unavailable', 'Server unavailable. Please try again later.'));
        }
    };

    // if (loading) return <Typography>{t('generate_invoice.loading', 'Loading...')}</Typography>;
    // Show all fields but disable them if loading failed, except for the back button
    // if (loadError) return (
    //   <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto', mt: 4 }}>
    //     <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
    //       <IconButton onClick={() => window.history.back()} color="inherit" sx={{ mr: 1 }}>
    //       </IconButton>
    //       <Typography variant="h4" gutterBottom>{t('generate_invoice.title', 'Generate Invoice')}</Typography>
    //     </Box>
    //     <Typography color="error" sx={{ mb: 2, pointerEvents: 'auto', opacity: 1 }}>
    //       {loadError}
    //     </Typography>
    //     <form autoComplete="off">
    //       <Grid container spacing={2}>
    //         <Grid item xs={12} sm={6}>
    //           <TextField label={t('generate_invoice.invoice_no', 'Invoice Number')} value={nextInvoiceNumber} InputProps={{ readOnly: true, disabled: true }} fullWidth margin="normal" />
    //         </Grid>
    //         <Grid item xs={12} sm={6}>
    //           <TextField label={t('generate_invoice.status', 'Status')} value="CREATED" InputProps={{ readOnly: true, disabled: true }} fullWidth margin="normal" />
    //         </Grid>
    //         <Grid item xs={12} sm={6}>
    //           <TextField label={t('generate_invoice.generated', 'Generated Date')} value={format(new Date(), 'yyyy-MM-dd HH:mm:ss')} InputProps={{ readOnly: true, disabled: true }} fullWidth margin="normal" />
    //         </Grid>
    //         <Grid item xs={12} sm={6}>
    //           <TextField label={<span>{t('generate_invoice.due', 'Due Date')}<RedDot /></span>} type="date" value={dueDate ? format(new Date(dueDate), 'yyyy-MM-dd') : ''} disabled fullWidth margin="normal" InputLabelProps={{ shrink: true }} inputProps={{ required: false }} />
    //         </Grid>
    //       </Grid>
    //       <Box mt={3}>
    //         <Typography variant="h6" sx={{ mb: 2 }}>
    //           {t('generate_invoice.lines', 'Invoice Lines')}
    //         </Typography>
    //         {(invoiceLines && invoiceLines.length > 0 ? invoiceLines : [{ id: 'dummy', productId: '', quantity: 1 }]).map((line, idx) => (
    //           <Grid container spacing={2} alignItems="center" key={line.id || idx} sx={{ mb: 2 }}>
    //             <Grid item sx={{ flex: 2, minWidth: 200 }}>
    //               <FormControl fullWidth disabled>
    //                 <InputLabel id={`product-label-${line.id}`}>{t('generate_invoice.product', 'Product')}<RedDot /></InputLabel>
    //                 <Select labelId={`product-label-${line.id}`} value={line.productId || ''} label={t('generate_invoice.product', 'Product')} inputProps={{ required: false }} disabled>
    //                   <MenuItem value=""><em>{t('generate_invoice.none', 'None')}</em></MenuItem>
    //                 </Select>
    //               </FormControl>
    //             </Grid>
    //             <Grid item sx={{ flex: 1, minWidth: 120 }}>
    //               <TextField label={t('generate_invoice.quantity', 'Quantity')} type="number" value={line.quantity} disabled inputProps={{ min: 1, required: false }} fullWidth />
    //             </Grid>
    //           </Grid>
    //         ))}
    //       </Box>
    //       <Box mt={3}>
    //         <Typography variant="h6" sx={{ mb: 2 }}>
    //           {t('generate_invoice.households', 'Households')}
    //         </Typography>
    //         <List>
    //           <ListItem>
    //             <Checkbox disabled />
    //             <ListItemText primary={t('generate_invoice.household', 'Household')} />
    //           </ListItem>
    //         </List>
    //       </Box>
    //     </form>
    //   </Paper>
    // );

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            <Box sx={{maxWidth: 800, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('generate_invoice.title', 'Generate Invoice')}</Typography>
                    {loadError && (
                        <Typography color="error" sx={{mb: 2}}>
                            {t('households.load_error', 'Failed to load households. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>
            <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 2}}>
                {submitError && (
                    <Typography color="error" sx={{mb: 2}}>
                        {submitError}
                    </Typography>
                )}
                <form onSubmit={e => {
                    e.preventDefault();
                    handleSubmit(e);
                }} autoComplete="off">
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField label={t('generate_invoice.invoice_no', 'Invoice Number')}
                                       value={nextInvoiceNumber} InputProps={{readOnly: true, disabled: true}} fullWidth
                                       margin="normal"/>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label={t('generate_invoice.status', 'Status')} value="CREATED"
                                       InputProps={{readOnly: true, disabled: true}} fullWidth margin="normal"/>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label={t('generate_invoice.generated', 'Generated Date')}
                                       value={format(new Date(), 'yyyy-MM-dd HH:mm:ss')}
                                       InputProps={{readOnly: true, disabled: true}} fullWidth margin="normal"/>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label={<span>{t('generate_invoice.due', 'Due Date')}<RedDot/></span>}
                                type="date"
                                value={dueDate ? format(new Date(dueDate), 'yyyy-MM-dd') : ''}
                                onChange={e => setDueDate(e.target.value)}
                                error={Boolean(errors.dueDate)}
                                helperText={errors.dueDate || ''}
                                fullWidth
                                margin="normal"
                                InputLabelProps={{shrink: true}}
                                inputProps={{required: false}}
                            />
                        </Grid>
                    </Grid>
                    <Box mt={3}>
                        <Typography variant="h6" sx={{mb: 2}} color={errors.invoiceLines ? 'error' : undefined}>
                            {t('generate_invoice.lines', 'Invoice Lines')}{errors.invoiceLines ? ` - ${errors.invoiceLines}` : ''}
                        </Typography>
                        {invoiceLines.map((line, idx) => (
                            <Grid container spacing={2} alignItems="center" key={line.id} sx={{mb: 2}}>
                                <Grid item sx={{flex: 2, minWidth: 200}}>
                                    <FormControl fullWidth error={Boolean(errors[`product-${idx}`])}>
                                        <InputLabel
                                            id={`product-label-${line.id}`}>{t('generate_invoice.product', 'Product')}<RedDot/></InputLabel>
                                        <Select
                                            labelId={`product-label-${line.id}`}
                                            value={line.productId || ''}
                                            label={t('generate_invoice.product', 'Product')}
                                            onChange={e => handleLineChange(line.id, 'productId', e.target.value)}
                                            inputProps={{required: false}}
                                        >
                                            <MenuItem value=""><em>{t('generate_invoice.none', 'None')}</em></MenuItem>
                                            {products.map((product) => (
                                                <MenuItem key={product.id} value={product.id}>{product.name}</MenuItem>
                                            ))}
                                        </Select>
                                        {errors[`product-${idx}`] && (
                                            <Typography color="error"
                                                        variant="caption">{errors[`product-${idx}`]}</Typography>
                                        )}
                                    </FormControl>
                                </Grid>
                                <Grid item sx={{flex: 1, minWidth: 120}}>
                                    <TextField
                                        label={t('generate_invoice.quantity', 'Quantity')}
                                        type="number"
                                        value={line.quantity}
                                        onChange={e => handleLineChange(line.id, 'quantity', e.target.value)}
                                        inputProps={{min: 1, required: false}}
                                        error={Boolean(errors[`quantity-${idx}`])}
                                        helperText={errors[`quantity-${idx}`] || ''}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item sx={{flex: 1, minWidth: 120}}>
                                    <TextField
                                        label={t('generate_invoice.total', 'Total Price')}
                                        value={line.totalPrice || 0}
                                        InputProps={{readOnly: true, disabled: true}}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item>
                                    <IconButton onClick={() => handleDeleteLine(line.id)} aria-label="delete">
                                        <DeleteIcon/>
                                    </IconButton>
                                </Grid>
                            </Grid>
                        ))}
                        <Button startIcon={<AddIcon/>} onClick={handleAddLine} sx={{mt: 2, mr: 2}}
                                variant="outlined">{t('generate_invoice.add_line', 'Add Line')}</Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            sx={{mt: 2}}
                            onClick={() => setInvoiceLines([{
                                id: Math.random().toString(36).substring(2, 12),
                                productId: '',
                                quantity: 1,
                                totalPrice: 0
                            }])}
                        >
                            {t('generate_invoice.clear_lines', 'CLEAR')}
                        </Button>
                    </Box>
                    <Box mt={3}>
                        <Typography variant="h6" sx={{mb: 1}} color={errors.households ? 'error' : undefined}>
                            {t('generate_invoice.households', 'Households')}{errors.households ? ` - ${errors.households}` : ''}
                        </Typography>
                        <List sx={errors.households ? {border: '1px solid #d32f2f', borderRadius: 1} : {}}>
                            {households.map((hh) => (
                                <ListItem key={hh.id}>
                                    <Checkbox
                                        checked={checkedHouseholds.includes(hh.id)}
                                        onChange={() => handleHouseholdCheck(hh.id)}
                                    />
                                    <ListItemText primary={hh.name}/>
                                </ListItem>
                            ))}
                        </List>
                    </Box>
                    <Box mt={3}>
                        <Button type="submit" variant="contained" color="primary" sx={{mr: 2}}>
                            {t('generate_invoice.generate', 'Generate Invoice')}
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            sx={{mr: 2}}
                            onClick={() => {
                                setInvoiceLines([{
                                    id: Math.random().toString(36).substring(2, 12),
                                    productId: '',
                                    quantity: 1,
                                    totalPrice: 0
                                }]);
                                setDueDate(format(addDays(new Date(), defaultDueDays), 'yyyy-MM-dd'));
                                setCheckedHouseholds([]);
                                setErrors({});
                            }}
                        >
                            {t('generate_invoice.clear_form', 'CLEAR')}
                        </Button>
                    </Box>
                </form>
            </Paper>
        </Container>
    );
}

export default GenerateInvoice;
