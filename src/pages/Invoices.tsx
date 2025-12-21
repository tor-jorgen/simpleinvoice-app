import React, { FormEvent, use, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addDays } from 'date-fns';
import SearchableSelect from '../components/SearchableSelect.tsx';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Box, Button, Container, FormControl, Grid, IconButton, TextField, Typography } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { useLocation } from 'react-router-dom';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import TagControl from '../components/TagControl.tsx';
import PdfDialog, { fetchPdfDocument } from '../components/pdfdialog';
import {
  handleAddToArray,
  handleAddToStateArray,
  handleRemoveFromArray,
  handleReplaceArray,
  handleReplaceArrayItem,
  handleUpdate,
  handleUpdateArray,
  upsertArray,
} from '../utils/stateUtils.ts';
import ErrorDialog from '../components/ErrorDialog.tsx';
import RequiredLabel from '../components/RequiredLabel.tsx';
import useProducts from '../api/product/product.ts';
import useHouseholds from '../api/household/household.ts';
import useInvoices, { upsertInvoice } from '../api/invoice/invoice.ts';
import { toLocalizedCurrency, toLocalizedDate } from '../utils/localUtils.ts';
import InvoiceStatus, { getInvoiceStatusesFromCurrentStatus } from '../model/InvoiceStatus.ts';
import Selector from '../components/Selector.tsx';
import SpinnerButton from '../components/SpinnerButton.tsx';
import { isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import { REQUIRED_COLOR } from '../components/Constants.ts';
import Identifiable from '../model/Identifiable.ts';
import DialogDef from '../model/DialogDef.ts';
import Tag from '../model/Tag.ts';
import Product from '../model/Product.ts';
import Decimal from 'decimal.js';
import { ComponentType } from '../components/ComponentType.ts';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';
import ReadOnlyCurrency from '../components/ReadOnlyCurrency.tsx';
import Household from '../model/Household.ts';
import DecimalNumber, { createDecimalNumber, zero } from '../model/DecimalNumber.ts';
import Header from '../components/Header.tsx';
import SettingsContext from '../store/SettingsContext.tsx';
import Currency from '../model/Currency.ts';
import { parseInteger } from '../utils/numberUtils.ts';
import { focusLast } from '../utils/refUtils.ts';
import { getRequired } from '../utils/propertyUtil.ts';
import Invoice, { editCopyInvoice } from '../model/Invoice.ts';
import { PickerValue } from '@mui/x-date-pickers/internals';

const DEFAULT_STATUS = InvoiceStatus.CREATED;
const NO_OF_ROWS_PER_PAGE = 'invoices.noOfRowsPerPage';

const columns: Column[] = [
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

interface InvoiceRow extends Identifiable {
  id: string;
  invoiceNumber: number;
  householdName: string;
  address: string;
  status: string;
  generatedDate: string;
  dueDate: string;
  lines: string[];
  totalPrice: string;
  tags: string[];
  actions: {
    edit: boolean;
    delete: boolean;
    doc: boolean;
  };
}

interface ErrorDef {
  household?: boolean;
  status?: boolean;
  dueDate?: boolean;
  lines?: boolean;
  [key: string]: boolean | undefined;
}

interface FormInvoiceLine extends Identifiable {
  id: string;
  product: Product | null;
  quantity: number;
  price: DecimalNumber;
  tax: DecimalNumber;
  totalPrice: DecimalNumber;
  currency: Currency;
}

interface FormInvoice extends Identifiable {
  id: string;
  invoiceNumber: number;
  status: InvoiceStatus;
  generatedTime: Date;
  dueDate: Date;
  finalizedDate: Date | null;
  household: Household | null;
  invoiceFilePath: string | null;
  price: DecimalNumber;
  tax: DecimalNumber;
  totalPrice: DecimalNumber;
  currency: Currency;
  lines: FormInvoiceLine[];
  tags: Tag[];
}

const toInvoice = (form: FormInvoice): Invoice => {
  return {
    id: form.id,
    invoiceNumber: form.invoiceNumber,
    status: form.status,
    generatedTime: form.generatedTime,
    dueDate: form.dueDate,
    finalizedDate: form.finalizedDate,
    household: getRequired<Household>('household', form.household),
    invoiceFilePath: getRequired('invoiceFilePath', form.invoiceFilePath),
    price: zero(),
    tax: zero(),
    totalPrice: zero(),
    currency: form.currency,
    tags: form.tags,
    lines: form.lines.map((line) => ({
      id: line.id,
      product: getRequired<Product>('product', line.product),
      quantity: line.quantity,
      price: zero(),
      tax: zero(),
      totalPrice: zero(),
      currency: line.currency,
    })),
  };
};

/**
 * The invoices page
 */
const Invoices = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { settings, loading: settingsLoading, loadError: settingsLoadError } = use(SettingsContext);

  const getInitialDueDate = useCallback(
    (date: Date, defaultDueDays: number | null = null): Date => {
      return addDays(date, defaultDueDays || settings?.defaultDueDays || 0);
    },
    [settings?.defaultDueDays],
  );

  const initialInvoice: FormInvoice = {
    id: '',
    invoiceNumber: 0,
    generatedTime: new Date(),
    dueDate: getInitialDueDate(new Date()),
    finalizedDate: null,
    household: null,
    status: DEFAULT_STATUS,
    invoiceFilePath: null,
    price: zero(),
    tax: zero(),
    totalPrice: zero(),
    currency: settings?.defaultCurrency || Currency.NONE,
    lines: [],
    tags: [],
  };

  const initialInvoiceLine: FormInvoiceLine = {
    id: '',
    product: null,
    quantity: 1,
    price: zero(),
    tax: zero(),
    totalPrice: zero(),
    currency: settings?.defaultCurrency || Currency.NONE,
  };

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);

  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });
  const [pdfDocumentUrl, setPdfDocumentUrl] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormInvoice>(initialInvoice);
  const [errors, setErrors] = useState<ErrorDef>({});

  // Check if page was opened with a limited set of invoices
  const invoiceIds = location.state?.ids || [];
  if (invoiceIds.length > 0) {
    if (!selectedItems || selectedItems.length === 0) {
      setSelectedItems(invoiceIds);
    }
  }

  const {
    values: invoices,
    loading: invoicesLoading,
    error: invoicesLoadError,
    setValues: setInvoices,
  } = useInvoices(true, false, selectedItems);
  const { values: products, loading: productsLoading, error: productsLoadError } = useProducts(true);
  const { values: households, loading: householdsLoading, error: householdsLoadError } = useHouseholds(true);

  const noOfRowsPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);

  // Focus management
  const householdInputRef = useRef<HTMLInputElement>(null);
  const [shouldFocusHousehold, setShouldFocusHousehold] = useState<boolean>(false);
  const productInputRefs = useRef<HTMLInputElement[]>([]); // One ref for each product line
  const [shouldFocusProduct, setShouldFocusProduct] = useState(false);

  useEffect(() => {
    if (shouldFocusHousehold && householdInputRef.current) {
      householdInputRef.current.focus();
      setShouldFocusHousehold(false);
    } else if (shouldFocusProduct && focusLast(productInputRefs)) {
      setShouldFocusProduct(false);
    }
  }, [shouldFocusHousehold, shouldFocusProduct]);

  useEffect(() => {
    if (settings?.defaultDueDays) {
      setFormData((prev: FormInvoice) => ({
        ...prev,
        dueDate: getInitialDueDate(prev.generatedTime, settings?.defaultDueDays),
      }));
    }
    if (settings?.defaultCurrency) {
      handleUpdate(setFormData, 'currency', settings?.defaultCurrency);
    }
  }, [settings?.defaultDueDays, settings?.defaultCurrency, getInitialDueDate]);

  const calculateTotal = (line: FormInvoiceLine) => {
    const productPrice = line.product?.price?.value || Decimal(0);
    const taxPercentage = line.product?.taxPercentage?.value || Decimal(0);
    const tax = productPrice.mul(taxPercentage.div(100));
    const total = productPrice.add(tax).mul(line.quantity);
    return createDecimalNumber(total);
  };

  // Calculate total price for each line and overall total
  const calculateFormData = (): FormInvoice => {
    const updatedLines = formData.lines.map((line) => ({
      ...line,
      totalPrice: calculateTotal(line),
    }));
    const totalPrice: Decimal = updatedLines.reduce(
      (sum: Decimal, line: FormInvoiceLine) => (line.totalPrice ? sum.plus(line.totalPrice?.value || Decimal(0)) : sum),
      new Decimal(0),
    );
    return {
      ...formData,
      lines: updatedLines,
      totalPrice: createDecimalNumber(totalPrice),
    };
  };

  const calculatedFormData: FormInvoice = calculateFormData();
  const isLoading = settingsLoading || invoicesLoading || productsLoading || householdsLoading;
  const isLoadError = settingsLoadError || invoicesLoadError || productsLoadError || householdsLoadError;

  const handleProductRef = (index: number) => (element: HTMLInputElement) => {
    if (element) {
      productInputRefs.current[index] = element;
    }
  };

  const handleInputChange = (name: string, value: string | Household | InvoiceStatus) => {
    handleUpdate(setFormData, name as keyof FormInvoice, value);
  };

  const handleDateChange = (name: string) => (value: PickerValue) => {
    if (name === 'generatedDate') {
      setFormData((prev: FormInvoice) => ({
        ...prev,
        generatedDate: value,
        dueDate: getInitialDueDate(value as Date),
      }));
    } else {
      handleUpdate(setFormData, name as keyof FormInvoice, value as Date);
    }
  };

  const addProductLine = () => {
    handleAddToArray(setFormData, 'lines', initialInvoiceLine);
  };

  const handleInvoiceLineChange = (index: number, field: string, value: number | Product) => {
    handleUpdateArray(setFormData, 'lines', index, field as keyof FormInvoiceLine, value);
  };

  const handleProductChange = (index: number, value: Product) => {
    handleInvoiceLineChange(index, 'product', value);
  };

  const removeProductRef = (index: number) => {
    const newRefs = [...productInputRefs.current];
    newRefs.splice(index, 1);
    productInputRefs.current = newRefs;
  };

  const removeProductLine = (index: number) => {
    removeProductRef(index);
    handleRemoveFromArray(setFormData, 'lines', index);
    setShouldFocusProduct(true);
  };

  const resetForm = () => {
    setFormData({
      ...initialInvoice,
    });
  };

  const clearForm = () => {
    resetForm();
    setEditingId(null);
    setErrors({});
  };

  const toInvoiceList = (): Row<InvoiceRow>[] => {
    return invoices
      ? invoices.map((inv: FormInvoice) => {
          return {
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            householdName: inv.household?.name || '',
            address: getRequired('address', inv.household?.address),
            status: t(inv.status.labelKey),
            generatedDate: toLocalizedDate(inv.generatedTime),
            dueDate: toLocalizedDate(inv.dueDate),
            totalPrice: toLocalizedCurrency(inv.totalPrice.value),
            lines: inv.lines.map((l) => `${l.product?.name} x ${l.quantity}`),
            tags: inv.tags ? inv.tags.map((t) => t.name) : [],
            name: inv.household?.name || '',
            actions: {
              edit: true,
              delete: true,
              doc: true,
            },
          };
        })
      : [];
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const handleTagsChanged = (_type: ComponentType, name: string, value: Tag[]) => {
    handleReplaceArray(setFormData, name as keyof FormInvoice, value);
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    if (!calculatedFormData.household) newErrors.household = true;
    if (!calculatedFormData.status) newErrors.status = true;
    if (!calculatedFormData.dueDate) newErrors.dueDate = true;
    if (!calculatedFormData.lines || calculatedFormData.lines.length === 0) newErrors.lines = true;
    calculatedFormData.lines?.forEach((line, idx) => {
      if (!line.product) newErrors[`product-${idx}-productId`] = true;
      if (!line.quantity) newErrors[`product-${idx}-quantity`] = true;
    });
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const upsert = async (invoice: FormInvoice, id: string | null, cleanup: boolean) => {
    setIdDisabledRow(id);
    setSubmitting(true);
    try {
      const response = await upsertInvoice(toInvoice(invoice), id);
      if (!response.ok) {
        setErrorDialog({ open: true, messageKey: id ? 'invoices.error.update' : 'invoices.error.register' });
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
        setErrors({});
      }
    } catch (_err) {
      setErrorDialog({ open: true, messageKey: id ? 'invoices.error.update' : 'invoices.error.register' });
    } finally {
      setIdDisabledRow(null);
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    closeErrorDialog();
    if (!validate()) return;
    await upsert(calculatedFormData, editingId, true);
  };

  const getInvoice = (id: string) => {
    return invoices.find((invoice) => invoice.id === id);
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  const clearLastLine = () => {
    handleReplaceArrayItem(setFormData, 'lines', formData.lines.length - 1, { ...initialInvoiceLine });
    setShouldFocusProduct(true);
  };

  const handleEdit = (invoiceId: string) => {
    setFormData(editCopyInvoice(getRequired('invoiceId', getInvoice(invoiceId))));
    setEditingId(invoiceId);
    setShouldFocusHousehold(true);
  };

  const getCanShowDoc = (invoiceId: string) => {
    return !!getInvoice(invoiceId)?.invoiceFilePath;
  };

  const handleShowDoc = (invoiceId: string) => {
    fetchPdfDocument(getRequired('invoiceId', getInvoice(invoiceId)).id, () => {
      setErrorDialog({ open: true, messageKey: 'invoices.error.document' });
    }).then((url) => setPdfDocumentUrl(url));
  };

  const canEdit = (invoiceId: string) => {
    return getInvoice(invoiceId)?.status === InvoiceStatus.CREATED;
  };

  return (
    <Container maxWidth="lg">
      <PointerEventsCapturer captureEvents={isLoadError} />
      <Header
        isLoading={isLoading}
        isError={isLoadError}
        titleKey="invoices.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={isLoadError}>
        <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
          {editingId ? t('invoices.edit') : t('invoices.register')}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField
                name="invoice_number"
                label={RequiredLabel({ label: t('invoices.form.invoice_no') })}
                value={calculatedFormData.invoiceNumber}
                fullWidth
                disabled={true}
                helperText={t('invoices.form.invoice_no_help')}
              />
            </Grid>
            <Grid size={{ xs: 10, sm: 5 }}>
              <FormControl fullWidth error={!!errors.household}>
                <SearchableSelect
                  options={
                    households
                      ? households.map((h) => ({
                          label: h.name || '',
                          value: h,
                        }))
                      : []
                  }
                  value={calculatedFormData.household}
                  onChange={(value: Identifiable | null) => handleInputChange('household', value as Household)}
                  label={RequiredLabel({ label: t('invoices.form.household') })}
                  error={!!errors.household}
                  helperText={errors.household ? t('common.required') : ''}
                  name="household"
                  inputRef={householdInputRef}
                  autoFocus={true}
                />
              </FormControl>
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <Selector<InvoiceStatus>
                name="status"
                current={calculatedFormData.status}
                labelKey={'invoices.form.status'}
                required
                selectables={getInvoiceStatusesFromCurrentStatus(calculatedFormData.status, calculatedFormData.id)}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <DateTimePicker
                label={RequiredLabel({ label: t('invoices.form.date') })}
                value={calculatedFormData.generatedTime}
                onChange={handleDateChange('generatedDate')}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    InputProps: {
                      readOnly: true,
                      disabled: true,
                      endAdornment: null, // Remove calendar icon
                      sx: { '& .MuiInputAdornment-root': { display: 'none' } },
                    },
                  },
                }}
                slots={{ openPickerIcon: () => null }}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <DatePicker
                label={RequiredLabel({ label: t('invoices.form.due_date') })}
                value={calculatedFormData.dueDate}
                onChange={handleDateChange('dueDate')}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.dueDate,
                    helperText: errors.dueDate ? t('invoices.form.required') : '',
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 10, sm: 5 }}>
              <TagControl
                name="tags"
                label={t('invoices.form.tags', 'Tags')}
                selectedTags={calculatedFormData.tags}
                onChange={handleTagsChanged}
              />
            </Grid>
          </Grid>
          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
            <RequiredLabel label={t('invoices.form.products.header')} />
          </Typography>
          {errors.lines && calculatedFormData.lines.length === 0 && (
            <Typography variant="caption" sx={{ color: REQUIRED_COLOR, mb: 2, display: 'block' }}>
              {t('common.required')}
            </Typography>
          )}
          {calculatedFormData.lines.map((line, index) => {
            return (
              <Grid container key={index} spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 8, sm: 4 }}>
                  <FormControl fullWidth sx={{ flexGrow: 1 }} error={!!errors[`product-${index}-productId`]}>
                    <SearchableSelect
                      options={
                        products
                          ? products.map((product) => ({
                              label: product.name,
                              value: product,
                            }))
                          : []
                      }
                      value={line.product}
                      onChange={(val) => handleProductChange(index, val as Product)}
                      label={t('invoices.form.products.product')}
                      error={!!errors[`product-${index}-productId`]}
                      helperText={errors[`product-${index}-productId`] ? t('common.required') : ''}
                      name={`product-${index}-productId`}
                      inputRef={handleProductRef(index)}
                      autoFocus={true}
                    />
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 2, sm: 1 }}>
                  <TextField
                    name="quantity"
                    label={RequiredLabel({ label: t('invoices.form.products.quantity') })}
                    value={line.quantity}
                    onChange={(e) =>
                      // handleInvoiceLineChange(index, 'quantity', e.target.value.replace(/[^0-9]/g, ''))
                      handleInvoiceLineChange(index, 'quantity', Number(e.target.value))
                    }
                    slotProps={{
                      htmlInput: {
                        min: 1,
                      },
                    }}
                    type="number"
                    error={!!errors[`product-${index}-quantity`]}
                    helperText={errors[`product-${index}-quantity`] ? t('common.required') : ''}
                  />
                </Grid>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <ReadOnlyCurrency labelKey="invoices.form.products.total_price" value={line.totalPrice} />
                </Grid>
                {/* flex will center the switch vertically */}
                <Grid display={'flex'}>
                  <IconButton onClick={() => removeProductLine(index)} sx={{ ml: 1 }}>
                    <DeleteIcon />
                  </IconButton>
                </Grid>
              </Grid>
            );
          })}
          <Grid container spacing={2}>
            <Grid>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                color="primary"
                onClick={addProductLine}
                sx={{ mb: 2 }}
              >
                {t('invoices.form.products.add')}
              </Button>
            </Grid>
            <Grid>
              <Button
                variant="outlined"
                color="secondary"
                sx={{ mb: 2 }}
                onClick={clearLastLine}
                disabled={calculatedFormData.lines.length === 0}
              >
                {t('invoices.form.products.clear')}
              </Button>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            {/* Add empty grids to align the total price with the total price on each line */}
            <Grid size={{ xs: 8, sm: 4 }}></Grid>
            <Grid size={{ xs: 2, sm: 1 }}></Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <ReadOnlyCurrency labelKey="invoices.form.total_price" value={calculatedFormData.totalPrice} />
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid>
              <SpinnerButton
                name={editingId !== null ? t('invoices.form.edit') : t('invoices.form.add')}
                busy={submitting}
              />
            </Grid>
            <Grid>
              <Button variant="outlined" color="secondary" onClick={clearForm}>
                {t('invoices.form.clear')}
              </Button>
            </Grid>
          </Grid>
        </form>
      </OpaqueBox>

      <Box sx={{ mx: 'auto', mt: 2 }}>
        <EnhancedTable
          header={t('invoices.table.header.title')}
          columns={columns}
          rows={toInvoiceList()}
          initialOrderBy={'invoiceNumber'}
          initialOrder={Order.DESCENDING}
          idDisabledRow={idDisabledRow}
          isRowSelectable={false}
          canEdit={canEdit}
          onEdit={handleEdit}
          canDelete={() => false}
          onDelete={() => {}}
          canShowDoc={getCanShowDoc}
          onShowDoc={handleShowDoc}
          defaultRowPerPage={noOfRowsPerPage}
          onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
        />
      </Box>

      <PdfDialog
        titleKey={'invoices.document_dialog.title'}
        pdfDocumentUrl={pdfDocumentUrl}
        onClose={() => setPdfDocumentUrl(null)}
      />

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />
    </Container>
  );
};

export default Invoices;
