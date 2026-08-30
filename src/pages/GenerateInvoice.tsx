import React, { SubmitEvent, use, useCallback, useEffect, useRef, useState } from 'react';
import { Box, Button, Container, Grid, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SearchableSelect from '../components/SearchableSelect.tsx';
import TagControl from '../components/TagControl.tsx';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import useHouseholds from '../api/household/household.ts';
import useProducts from '../api/product/product.ts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  handleAddToArray,
  handleRemoveFromArray,
  handleReplaceArray,
  handleUpdate,
  handleUpdateArray,
} from '../utils/stateUtils.ts';
import Checkbox from '@mui/material/Checkbox';
import { generateInvoices } from '../api/invoice/invoice.ts';
import SpinnerButton from '../components/SpinnerButton.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import RequiredLabel from '../components/RequiredLabel.tsx';
import { isObjNotNull, isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import Tag from '../model/Tag.ts';
import DecimalNumber, { createDecimalNumber, zero } from '../model/DecimalNumber.ts';
import { addDays } from 'date-fns';
import DialogDef from '../model/DialogDef.ts';
import SettingsContext from '../store/SettingsContext.tsx';
import Decimal from 'decimal.js';
import Household from '../model/Household.ts';
import { ComponentType } from '../components/ComponentType.ts';
import Product from '../model/Product.ts';
import ReadOnlyCurrency from '../components/ReadOnlyCurrency.tsx';
import Identifiable from '../model/Identifiable.ts';
import ErrorText from '../components/ErrorText.tsx';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import Header from '../components/Header.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';
import EmailData from '../model/EmailData.ts';
import Currency from '../model/Currency.ts';
import { parseInteger } from '../utils/numberUtils.ts';
import { focusLast } from '../utils/refUtils.ts';
import InvoiceData from '../model/InvoiceData.ts';
import { getRequired } from '../utils/propertyUtil.ts';
import { PickerValue } from '@mui/x-date-pickers/internals';
import CollapsibleTextField from '../components/CollapsibleTextField.tsx';

const NO_OF_ROWS_PER_PAGE = 'generate_invoices.noOfRowsPerPage';

const columns: Column[] = [
  {
    id: 'checkbox',
    type: CellType.CHECKBOX,
    disablePadding: false,
    label: '',
    align: Align.CENTER,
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

interface HouseholdRow extends Identifiable {
  id: string;
  householdName: string;
  address: string;
  zipCode: string;
  city: string;
  tags: string[];
  actions: {
    edit: false;
    delete: false;
    doc: false;
  };
}

interface ErrorDef {
  householdIds?: boolean;
  status?: boolean;
  dueDate?: boolean;
  lines?: boolean;
  emailSubject?: boolean;
  [key: string]: boolean | undefined;
}

interface FormInvoiceLine extends Identifiable {
  id: string;
  product: Product | null;
  quantity: number;
  price: DecimalNumber | null;
  tax: DecimalNumber | null;
  totalPrice: DecimalNumber | null;
  currency: Currency;
}

interface FormInvoice {
  dueDate: Date;
  tags: Tag[];
  lines: FormInvoiceLine[];
  totalPrice: DecimalNumber | null;
  householdIds: string[];
  sendEmail: boolean;
}

/**
 * Map form data to InvoiceData
 *
 * Map necessary properties only, the rest will be calculated on the server
 *
 * @param form the form data to map
 */
const toInvoiceData = (form: FormInvoice): InvoiceData => {
  return {
    dueDate: form.dueDate,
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
    totalPrice: zero(),
    householdIds: form.householdIds,
    sendEmail: form.sendEmail,
  };
};

const GenerateInvoice = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { settings, loading: settingsLoading, loadError: settingsLoadError } = use(SettingsContext);

  const getInitialDueDate = useCallback(
    (date: Date, defaultDueDays: number | null = null): Date => {
      return addDays(date, defaultDueDays || settings?.defaultDueDays || 0);
    },
    [settings?.defaultDueDays],
  );

  const initialInvoiceLine: FormInvoiceLine = {
    id: '',
    product: null,
    quantity: 1,
    price: null,
    tax: null,
    totalPrice: null,
    currency: settings?.defaultCurrency || Currency.NONE,
  };

  const initialFormState: FormInvoice = {
    dueDate: getInitialDueDate(new Date()),
    tags: [],
    lines: [initialInvoiceLine],
    totalPrice: null,
    householdIds: [],
    sendEmail: false,
  };

  const { values: products, loading: productsLoading, error: productsLoadError } = useProducts(true);
  const { values: households, loading: householdsLoading, error: householdsLoadError } = useHouseholds(true);

  // To slow when having this in 'formState', since typing requires a fast state
  const initialEmail: EmailData = {
    subject: settings?.defaultEmailSubject || '',
    text: settings?.defaultEmailText || '',
  };

  const [formData, setFormData] = useState<FormInvoice>(initialFormState);
  const [comment, setComment] = useState<string>('');
  const [email, setEmail] = useState<EmailData>(initialEmail);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<ErrorDef>({});
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });

  const dueDateInputRef = useRef<HTMLInputElement>(null);
  const [shouldFocusDueDate, setShouldFocusDueDate] = useState<boolean>(true);
  const productInputRefs = useRef<HTMLInputElement[]>([]);
  const [shouldFocusProduct, setShouldFocusProduct] = useState<boolean>(false);

  const isLoading = settingsLoading || productsLoading || householdsLoading;
  const isLoadError = settingsLoadError || productsLoadError || householdsLoadError;

  const noOfRowsPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);
  const [commentExpanded, setCommentExpanded] = useState(false);

  useEffect(() => {
    if (shouldFocusDueDate && dueDateInputRef.current) {
      dueDateInputRef.current.focus();
      setShouldFocusDueDate(false);
    } else if (shouldFocusProduct && focusLast(productInputRefs)) {
      setShouldFocusProduct(false);
    }
  }, [shouldFocusDueDate, shouldFocusProduct]);

  useEffect(() => {
    if (settings?.defaultDueDays) {
      handleUpdate(setFormData, 'dueDate', getInitialDueDate(new Date(), settings?.defaultDueDays));
    }
  }, [settings?.defaultDueDays, getInitialDueDate]);

  // Calculate total price for each line and overall total
  const calculateFormData = (): FormInvoice => {
    const updatedLines = formData.lines.map((line) => ({
      ...line,
      totalPrice: createDecimalNumber((line.product?.price?.value || Decimal(0)).mul(line.quantity || 0)),
    }));
    const totalPrice: Decimal = updatedLines.reduce(
      (sum: Decimal, line: FormInvoiceLine) => (line.totalPrice ? sum.plus(line.totalPrice?.value || Decimal(0)) : sum),
      new Decimal(0),
    );
    if (totalPrice.eq(formData.totalPrice?.value || Decimal(0))) {
      return formData;
    } else {
      return {
        ...formData,
        lines: updatedLines,
        totalPrice: createDecimalNumber(totalPrice),
      };
    }
  };

  const calculatedFormData: FormInvoice = calculateFormData();

  const handleUpdateInvoice = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    let v = null;
    if (type === 'checkbox') {
      v = checked;
    } else {
      v = value;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: v,
    }));
  };

  const handleDateChange = (name: string) => (value: PickerValue) => {
    handleReplaceArray(setFormData, name as keyof FormInvoice, value as Date);
  };

  const handleProductRef = (index: number) => (element: HTMLInputElement) => {
    if (element) {
      productInputRefs.current[index] = element;
    }
  };

  const handleTagsChanged = (_type: ComponentType, name: string, value: Tag[]) => {
    handleReplaceArray(setFormData, name as keyof FormInvoice, value);
  };

  const handleInvoiceLineChange = (index: number, field: string, value: number | Product) => {
    handleUpdateArray(setFormData, 'lines', index, field as keyof FormInvoiceLine, value);
  };

  const handleProductChange = (index: number, value: Product) => {
    handleInvoiceLineChange(index, 'product', value);
  };

  const handleUpdateEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    handleUpdate(setEmail, name as keyof EmailData, value);
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    if (!calculatedFormData.dueDate) {
      newErrors.dueDate = true;
    }
    if (!calculatedFormData.lines || calculatedFormData.lines.length === 0) {
      newErrors.lines = true;
    }
    calculatedFormData.lines.forEach((line, idx) => {
      if (!line.product) {
        newErrors[`product-${idx}-productId`] = true;
      }
      if (!line.quantity || Number(line.quantity) < 1) {
        newErrors[`product-${idx}-quantity`] = true;
      }
    });
    if (!calculatedFormData.householdIds || calculatedFormData.householdIds.length === 0) {
      newErrors.householdIds = true;
    }
    if (calculatedFormData.sendEmail && !email.subject) {
      newErrors.emailSubject = true;
    }
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    closeErrorDialog();
    if (!validate()) return;

    try {
      setSubmitting(true);
      const { ok, list } = await generateInvoices(toInvoiceData(calculatedFormData), email, comment);
      if (ok) {
        setComment('');
        setCommentExpanded(false);
        // Display the generated invoices
        navigate('/invoices', { state: { ids: list } });
      } else {
        setSubmitting(false);
        setErrorDialog({ open: true, messageKey: 'generate_invoices.error.generate_failed' });
      }
    } catch (error) {
      setSubmitting(false);
      console.error('Failed to generate invoices:', error);
      setErrorDialog({ open: true, messageKey: 'generate_invoices.error.generate_failed' });
    }
  };

  const handleClearForm = () => {
    setFormData(initialFormState);
    setComment('');
    setCommentExpanded(false);
    setEmail(initialEmail);
    setErrors({});
    closeErrorDialog();
    setShouldFocusDueDate(true);
  };

  const handleClearLastInvoiceLine = () => {
    if (calculatedFormData.lines.length > 0) {
      const lastIdx = calculatedFormData.lines.length - 1;
      handleRemoveFromArray(setFormData, 'lines', lastIdx);
      handleAddToArray(setFormData, 'lines', initialInvoiceLine);
      setShouldFocusProduct(true);
    }
  };

  const toHouseholdList = (): Row<HouseholdRow>[] => {
    return households
      ? households.map((household: Household) => ({
          id: household.id,
          householdName: household.name || '',
          address: household.address,
          zipCode: household.zipCode,
          city: household.city,
          tags: household.tags ? household.tags.map((t: Tag) => t.name) : [],
          name: household.name || '',
          inactive: household.inactive,
          actions: {
            view: false,
            edit: false,
            delete: false,
            doc: false,
          },
        }))
      : [];
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  return (
    <Container maxWidth="lg">
      <PointerEventsCapturer captureEvents={isLoadError} />
      <Header
        isLoading={isLoading}
        isError={isLoadError}
        titleKey="generate_invoices.title"
        errorKey={'common.error.server_unavailable'}
      />
      <form onSubmit={handleSubmit}>
        <OpaqueBox isOpaque={isLoadError}>
          <Grid sx={{ mx: 'auto' }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
              {t('generate_invoices.details')}
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 3 }}>
                <DatePicker
                  name="dueDate"
                  label={RequiredLabel({ label: t('generate_invoices.due_date') })}
                  value={calculatedFormData.dueDate}
                  onChange={handleDateChange('dueDate')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: errors?.dueDate,
                      helperText: errors?.dueDate,
                      inputRef: dueDateInputRef,
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 10, sm: 5 }}>
                <TagControl
                  name="tags"
                  label={t('generate_invoices.tags')}
                  selectedTags={calculatedFormData.tags}
                  onChange={handleTagsChanged}
                />
              </Grid>
            </Grid>
            <Grid sx={{ mt: 2 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('generate_invoices.invoice_lines.header')}
              </Typography>
              {(calculatedFormData.lines?.length > 0 ? calculatedFormData.lines : []).map((line, idx) => (
                <Grid container spacing={2} key={line.id || idx} sx={{ mb: 2, alignItems: 'center' }}>
                  <Grid size={{ xs: 10, sm: 6 }}>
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
                      onChange={(val) => handleProductChange(idx, val as Product)}
                      label={t('generate_invoices.invoice_lines.product')}
                      error={!!errors[`product-${idx}-productId`]}
                      helperText={errors[`product-${idx}-productId`] ? t('common.required') : ''}
                      name={`product-${idx}`}
                      inputRef={handleProductRef(idx)}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 2 }}>
                    <TextField
                      label={RequiredLabel({ label: t('generate_invoices.invoice_lines.quantity') })}
                      type="number"
                      value={line.quantity}
                      onChange={(e) => handleInvoiceLineChange(idx, 'quantity', Number(e.target.value))}
                      slotProps={{
                        htmlInput: {
                          min: 1,
                        },
                      }}
                      fullWidth
                      error={!!errors[`product-${idx}-quantity`]}
                      helperText={errors[`product-${idx}-quantity`] ? t('common.required') : ''}
                    />
                  </Grid>
                  <Grid>
                    <ReadOnlyCurrency labelKey="generate_invoices.invoice_lines.total_price" value={line.totalPrice} />
                  </Grid>
                  <Grid>
                    <Tooltip title={t('generate_invoices.invoice_lines.delete_tooltip')}>
                      <IconButton onClick={() => handleRemoveFromArray(setFormData, 'lines', idx)}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Grid>
                </Grid>
              ))}
              <Button
                variant="outlined"
                onClick={(_) => handleAddToArray(setFormData, 'lines', initialInvoiceLine)}
                sx={{ mt: 1, mr: 1 }}
              >
                <AddIcon /> {t('generate_invoices.add_invoice_line')}
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleClearLastInvoiceLine}
                sx={{ mt: 1 }}
                disabled={calculatedFormData.lines.length === 0}
              >
                {t('generate_invoices.clear_last_invoice_line')}
              </Button>
            </Grid>
            <Grid container spacing={2}>
              {/* Add empty grids to align the total price with the total price on each line */}
              <Grid size={{ xs: 10, sm: 6 }}></Grid>
              <Grid size={{ xs: 4, sm: 2 }}></Grid>
              <Grid>
                <ReadOnlyCurrency labelKey="generate_invoices.total_price" value={calculatedFormData.totalPrice} />
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
              {t('generate_invoices.email_details')}
            </Typography>
            <Grid container sx={{ mt: 2 }}>
              <Grid size={{ xs: 12, sm: 12 }}>
                <Checkbox name={'sendEmail'} checked={calculatedFormData.sendEmail} onChange={handleUpdateInvoice} />
                <Typography variant="body2" component="label" sx={{ ml: 1 }}>
                  {t('generate_invoices.send_email')}
                </Typography>
              </Grid>
              {formData.sendEmail ? (
                <>
                  <Grid size={{ xs: 12, sm: 12 }}>
                    <TextField
                      fullWidth
                      name={'subject'}
                      label={RequiredLabel({ label: t('generate_invoices.email_subject') })}
                      type="text"
                      value={email.subject}
                      onChange={handleUpdateEmail}
                      error={errors?.emailSubject}
                      helperText={t('generate_invoices.email_subject_help')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 12 }} sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={4}
                      name={'text'}
                      label={t('generate_invoices.email_text')}
                      type="text"
                      value={email.text}
                      onChange={handleUpdateEmail}
                      helperText={t('generate_invoices.email_text_help')}
                    />
                  </Grid>
                </>
              ) : (
                <></>
              )}
            </Grid>
          </Grid>
        </OpaqueBox>

        <Box sx={{ mx: 'auto', mt: 2 }}>
          <EnhancedTable
            header={t('generate_invoices.table.title')}
            columns={columns}
            rows={toHouseholdList()}
            initialOrderBy={'householdName'}
            initialOrder={Order.ASCENDING}
            isDisabled={isLoadError}
            isRowSelectable={true}
            onSelected={(selected) => {
              handleReplaceArray(setFormData, 'householdIds', selected);
            }}
            clearSelected={false}
            defaultRowPerPage={noOfRowsPerPage}
            onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
          />
          {isObjNotNull(errors) && <ErrorText text={t('generate_invoices.error.missing_required_fields')} />}
        </Box>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid size={{ xs: 12 }}>
            <CollapsibleTextField
              value={comment}
              onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
              onTextChanged={setComment}
              expanded={commentExpanded}
              label={t('generate_invoices.generate_comment')}
              rows={4}
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-start', gap: 2, mt: 3 }}>
          <SpinnerButton label={t('generate_invoices.generate')} busy={submitting} disabled={isLoadError} />
          <Button variant="outlined" color="secondary" onClick={handleClearForm} disabled={isLoadError}>
            {t('buttons.clear')}
          </Button>
        </Box>
      </form>

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />
    </Container>
  );
};

export default GenerateInvoice;
