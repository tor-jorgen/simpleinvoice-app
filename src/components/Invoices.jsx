import React, {useContext, useEffect, useRef, useState} from 'react';
import {useTranslation} from "react-i18next";
import {getStatusMenuItems, INVOICE_STATUS_CREATED} from "./Status";
import {addDays} from "date-fns";
import SearchableSelect from "./SearchableSelect";
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFns';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {DatePicker} from '@mui/x-date-pickers/DatePicker';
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
    useTheme
} from "@mui/material";
import {Add as AddIcon, Delete as DeleteIcon} from '@mui/icons-material';
import {DateTimePicker} from "@mui/x-date-pickers/DateTimePicker";
import {useLocation} from "react-router-dom";
import EnhancedTable, {Align, CellType, Order} from "./EnhancedTable";
import TagControl from "./TagControl";
import PdfDialog, {fetchPdfDocument} from "./PdfDialog";
import {
    handleAddToArray,
    handleAddToStateArray,
    handleRemoveFromArray,
    handleReplaceArray,
    handleUpdate,
    handleUpdateArray,
    upsertArray
} from "../utils/stateUtils";
import ErrorDialog from "./ErrorDialog";
import RequiredLabel, {REQUIRED_COLOR} from "./RequiredLabel";
import {SettingsContext} from "../settings/SettingsContext";
import useProducts from "../api/product";
import useHouseholds from "../api/household";
import {getInvoices, upsertInvoice} from "../api/invoice";

const defaultStatus = INVOICE_STATUS_CREATED
const NO_OF_ROWS_PER_PAGE = 'invoices.noOfRowsPerPage';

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

const initialFormState = {
    id: '',
    invoice_number: 0,
    generatedTime: null,
    dueDate: null,
    householdId: null,
    status: defaultStatus,
    invoice_file_path: null,
    lines: [],
    tags: [],
};

const initialProductLine = {
    productId: '',
    quantity: 1,
    totalPrice: 0
};

function Invoices() {
    const {t} = useTranslation();
    const theme = useTheme();
    const location = useLocation();
    const {settings} = useContext(SettingsContext);

    // Data loaded from backend
    const products = useProducts(true);
    const households = useHouseholds(true);
    const [invoices, setInvoices] = useState([]);

    const [selectedItems, setSelectedItems] = useState([]);
    const [disabledRow, setDisabledRow] = useState(null);

    // Dialogs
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

    const noOfRosPerPage = parseInt(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 10) || 50;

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
        getInvoices(false, selectedItems).then(result => {
            result.ok ? setInvoices(result.list) : setLoadError(true);
        })
        setShouldFocusHousehold(true);
        resetForm();
    }, []);

    // Focus when shouldFocusHousehold is true and input is present (also on formData.householdId and formData.invoice_number change)
    useEffect(() => {
        if (shouldFocusHousehold && householdInputRef.current) {
            focusHousehold();
            setShouldFocusHousehold(false);
        }
    }, [shouldFocusHousehold, householdInputRef.current, formData.householdId, formData.invoice_number]);

    // Calculate total price for each line and overall total, but only update if total has changed
    useEffect(() => {
        const updatedLines = formData.lines.map(line => ({
            ...line,
            totalPrice: (getProduct(line.productId)?.price || 0) * (line.quantity || 0),
        }));
        const totalPrice = updatedLines.reduce((sum, line) => sum + line.totalPrice, 0);
        if (totalPrice !== (formData.totalPrice || 0)) {
            setFormData(prev => ({
                ...prev,
                lines: updatedLines,
                totalPrice,
            }));
        }
    }, [formData.lines]);

    const handleInputChange = (e) => {
        handleUpdate(setFormData, e.target.name, e.target.value);
    };

    const handleDateChange = (name, value) => {
        if (name === 'generatedTime') {
            setFormData(prev => ({
                ...prev,
                generatedTime: value,
                dueDate: getInitialDueDate(value)
            }));
        } else {
            handleUpdate(setFormData, name, value)
        }
    };

    const getInitialDueDate = (generatedTime) => {
        return addDays(generatedTime, settings.defaultDueDays);
    };

    const addProductLine = () => {
        handleAddToArray(setFormData, 'lines', initialProductLine);
        setShouldFocusProduct(true);
    };

    const handleProductLineChange = (index, field, value) => {
        handleUpdateArray(setFormData, 'lines', index, field, value);
    };

    const handleProductChange = (idx, val) => {
        handleProductLineChange(idx, 'productId', val);
    };

    const removeProductLine = (index) => {
        handleRemoveFromArray(setFormData, 'lines', index);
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
        return invoices ? invoices.map(inv => {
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
        }) : [];
    }

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: null});
    };

    const handleTagsChanged = (event) => {
        handleReplaceArray(setFormData, 'tags', event.target.value);
    };

    const validate = () => {
        const newErrors = {};
        const required = t('common.required')
        if (!formData.householdId) newErrors.household = required;
        if (!formData.status) newErrors.status = required;
        if (!formData.dueDate) newErrors.dueDate = required;
        if (!formData.lines || formData.lines.length === 0) newErrors.lines = required;
        formData.lines?.forEach((line, idx) => {
            if (!line.productId) newErrors[`product-${idx}-productId`] = required;
            if (!line.quantity) newErrors[`product-${idx}-quantity`] = required;
        });
        setValidationErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const upsert = async (invoice, id, cleanup) => {
        setDisabledRow(id);
        try {
            const response = await upsertInvoice(invoice, id);
            if (!response.ok) {
                setErrorDialog({open: true, messageKey: id ? 'invoices.error.update' : 'invoices.error.register'})
                return;
            }

            if (selectedItems.length > 0 && !id) {
                // A new invoice was saved and the households to show were restricted initially, so add to the restricted list
                handleAddToStateArray(setSelectedItems, response.item.id);
            }

            if (id) {
                // Handle updated invoice
                setEditingId(null);
            }
            upsertArray(setInvoices, response.item);
            if (cleanup) {
                resetForm();
                setValidationErrors({});
            }
        } catch (err) {
            setErrorDialog({open: true, messageKey: id ? 'invoices.error.update' : 'invoices.error.register'})
        } finally {
            setDisabledRow(null);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        closeErrorDialog();
        if (!validate()) return;
        await upsert(formData, editingId, true);
    };

    const getInvoice = (id) => {
        return invoices.find(i => i.id === id);
    }

    const getProduct = (id) => {
        return products.list.find(i => i.id === id);
    }

    const getInvoiceFormData = (id) => {
        const invoice = getInvoice(id);
        return {
            id: invoice.id,
            invoice_number: invoice.invoice_number,
            generatedTime: invoice.generatedTime,
            dueDate: invoice.dueDate,
            householdId: invoice.household.id,
            status: invoice.status,
            invoice_file_path: invoice.invoice_file_path,
            lines: invoice.lines.map(line => ({
                productId: line.product.id,
                quantity: line.quantity,
                totalPrice: line.totalPrice,
            })),
            tags: invoice.tags,
        }
    }

    const handleChangedDefaultNoOfRows = (rows) => {
        localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows);
    }

    const clearForm = () => {
        resetForm();
        setEditingId(null);
        setValidationErrors({});
        setShouldFocusHousehold(true);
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
                                        label={RequiredLabel({label: t('invoices.form.invoice_no')})}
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
                                            options={households?.list ? households.list.map(h => ({
                                                label: h.name,
                                                value: h.id
                                            })) : []}
                                            value={formData.householdId}
                                            onChange={val => handleInputChange({
                                                target: {
                                                    name: 'householdId',
                                                    value: val
                                                }
                                            })}
                                            label={RequiredLabel({label: t('invoices.form.household')})}
                                            disabled={loadError}
                                            error={!!validationErrors.household}
                                            helperText={validationErrors.household}
                                            name="household"
                                            inputRef={node => householdInputRef.current = node}
                                        />
                                    </FormControl>
                                </Grid>
                                <Grid>
                                    <FormControl fullWidth margin="normal" sx={{minWidth: 240, maxWidth: 400}}
                                                 error={!!validationErrors.status} disabled={loadError}>
                                        <InputLabel>
                                            <RequiredLabel label={t('invoices.form.status')}/>
                                        </InputLabel>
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
                                    </FormControl>
                                </Grid>
                                <Grid size={{xs: 5, sm: 3}}>
                                    <DateTimePicker
                                        label={RequiredLabel({label: t('invoices.form.date')})}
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
                                        label={RequiredLabel({label: t('invoices.form.due_date')})}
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
                                <RequiredLabel label={t('invoices.form.products.header')}/>
                            </Typography>
                            {validationErrors.lines && formData.lines.length === 0 && (
                                <Typography variant="caption" sx={{color: REQUIRED_COLOR, mb: 2, display: 'block'}}>
                                    {t('common.required')}
                                </Typography>
                            )}
                            {formData.lines.length > 0 ? (
                                    <>
                                        {formData.lines.map((line, index) => {
                                            return (
                                                <Grid container key={index} spacing={2} sx={{mb: 2}}>
                                                    <Grid size={{xs: 8, sm: 4}}>
                                                        <FormControl fullWidth sx={{flexGrow: 1}}
                                                                     error={!!validationErrors[`product-${index}-productId`]}
                                                                     disabled={loadError}>
                                                            <SearchableSelect
                                                                options={products?.list ? products.list.map(p => ({
                                                                    label: p.name,
                                                                    value: p.id
                                                                })) : []}
                                                                value={line.productId}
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
                                                            label={RequiredLabel({label: t('invoices.form.quantity')})}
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
                                                            value={(line.totalPrice || 0).toFixed(2)}
                                                            InputProps={{readOnly: true, disabled: true}}
                                                            sx={{width: 120}}
                                                        />
                                                    </Grid>
                                                    <Grid>
                                                        <IconButton
                                                            onClick={() => removeProductLine(index)}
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
                                        value={(formData.totalPrice || 0).toFixed(2)}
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
                                    onClick={clearForm}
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
                    <EnhancedTable header={t('invoices.table.header.title')}
                                   columns={columns}
                                   rows={toInvoiceLines()}
                                   initialOrderBy={'invoiceNumber'}
                                   initialOrder={Order.DESCENDING}
                                   isDisabled={loadError}
                                   disabledRow={disabledRow}
                                   isRowSelectable={false}
                                   canEdit={(invoiceId) => {
                                       return getInvoice(invoiceId).status === INVOICE_STATUS_CREATED;
                                   }}
                                   onEdit={invoiceId => {
                                       setFormData(getInvoiceFormData(invoiceId));
                                       setEditingId(invoiceId);
                                       setShouldFocusHousehold(true);
                                   }}
                                   canDelete={() => {
                                       return false;
                                   }}
                                   onDelete={() => {
                                   }}
                                   canShowDoc={(invoiceId) => {
                                       return !!getInvoice(invoiceId).invoice_file_path;
                                   }}
                                   onShowDoc={(invoiceId) => {
                                       fetchPdfDocument(getInvoice(invoiceId).id, () => {
                                           setErrorDialog({open: true, messageKey: 'invoices.error.document'})
                                       }).then(url => setPdfDocumentUrl(url))
                                   }}
                                   defaultRowPerPage={noOfRosPerPage}
                                   onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
                    />
                </Box>
            </Container>

            <PdfDialog titleKey={'invoices.document_dialog.title'} pdfDocumentUrl={pdfDocumentUrl}
                       onClose={() => setPdfDocumentUrl(null)}/>

            <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog}/>
        </LocalizationProvider>
    )
}

export default Invoices;
