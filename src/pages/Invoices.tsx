import React, { SubmitEvent, use, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addDays } from 'date-fns';
import SearchableSelect from '../components/SearchableSelect.tsx';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Button,
  ButtonBaseActions,
  Collapse,
  Container,
  FormControl,
  Grid,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { useLocation, useNavigate } from 'react-router-dom';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import TagControl from '../components/TagControl.tsx';
import PdfDialog, { fetchPdfDocument } from '../components/pdfdialog';
import {
  handleAddToArray,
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
import useInvoices, { bulkUpdateInvoices, upsertInvoice } from '../api/invoice/invoice.ts';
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
import { getRequired } from '../utils/propertyUtil.ts';
import Invoice, { editCopyInvoice, invoiceIsEditable } from '../model/Invoice.ts';
import { PickerValue } from '@mui/x-date-pickers/internals';
import { focusLast } from '../utils/refUtils.ts';
import SnackbarInfo from '../components/SnackbarInfo.tsx';

const DEFAULT_STATUS = InvoiceStatus.CREATED;
const NO_OF_ROWS_PER_PAGE = 'invoices.noOfRowsPerPage';

interface Editable {
  statuses: InvoiceStatus[];
  singleEdit: boolean;
  bulkEdit: boolean;
}

const editableFields: Record<string, Editable> = {
  household: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  status: { statuses: [InvoiceStatus.CREATED, InvoiceStatus.DELIVERED], singleEdit: true, bulkEdit: true },
  dueDate: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  tags: {
    statuses: [
      InvoiceStatus.CREATED,
      InvoiceStatus.DELIVERED,
      InvoiceStatus.PAID,
      InvoiceStatus.REPLACED,
      InvoiceStatus.CANCELLED,
    ],
    singleEdit: true,
    bulkEdit: false,
  },
  comment: {
    statuses: [
      InvoiceStatus.CREATED,
      InvoiceStatus.DELIVERED,
      InvoiceStatus.PAID,
      InvoiceStatus.REPLACED,
      InvoiceStatus.CANCELLED,
    ],
    singleEdit: false,
    bulkEdit: true,
  },
  product: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  quantity: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  add_line: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  delete: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  clear_line: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  save: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
  clear: { statuses: [InvoiceStatus.CREATED], singleEdit: true, bulkEdit: false },
};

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
    invoiceFilePath: form.invoiceFilePath,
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

  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);
  const [clearSelected, setClearSelected] = useState<boolean>(false);

  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null, additionalMessage: null });
  const [snackbar, setSnackbar] = useState<DialogDef>({ open: false, messageKey: '', params: null });
  const [pdfDocumentUrl, setPdfDocumentUrl] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormInvoice>(initialInvoice);
  const [comment, setComment] = useState<string>('');
  const [errors, setErrors] = useState<ErrorDef>({});
  const isInitialized = useRef(false);

  // Check if page was opened with a limited set of invoices
  const invoiceIds = location.state?.ids || null;
  const initiallyLimited = invoiceIds?.length > 0;

  const singleInvoiceSelected = invoiceIds?.length == 1;
  const bulkUpdateActive = selectedItems.length > 0;

  const {
    values: invoices,
    loading: invoicesLoading,
    error: invoicesLoadError,
    setValues: setInvoices,
  } = useInvoices(false, false, invoiceIds);
  const { values: products, loading: productsLoading, error: productsLoadError } = useProducts(true);
  const { values: households, loading: householdsLoading, error: householdsLoadError } = useHouseholds(true);

  const noOfRowsPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);

  // Focus management
  const householdInputRef = useRef<HTMLInputElement>(null);
  const [shouldFocus, setShouldFocus] = useState<boolean>(false);
  const [shouldFocusHousehold, setShouldFocusHousehold] = useState<boolean>(false);
  const statusInputRef = useRef<HTMLInputElement>(null);
  const [shouldFocusStatus, setShouldFocusStatus] = useState<boolean>(false);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const [shouldFocusTag, setShouldFocusTag] = useState<boolean>(false);
  const productInputRefs = useRef<HTMLInputElement[]>([]); // One ref for each product line
  const addLineButtonRef = useRef<ButtonBaseActions>(null);
  const [shouldFocusProduct, setShouldFocusProduct] = useState(false);
  const [shouldFocusAddLine, setShouldFocusAddLine] = useState(false);
  const [currentInvoiceIsEditable, setCurrentInvoiceIsEditable] = useState(false);
  const [commentExpanded, setCommentExpanded] = useState(false);

  const isEditable = useCallback(
    (field: string) => {
      const editable = editableFields[field];
      if (!editable) {
        return false;
      }

      return (
        editable.statuses.includes(formData.status) &&
        ((bulkUpdateActive && editable.bulkEdit) || (!bulkUpdateActive && editable.singleEdit))
      );
    },
    [bulkUpdateActive, formData.status],
  );

  // Set initial form data if there is only one selected invoice
  // isInitialized is needed, because invoices is an array and it changes every time
  useEffect(() => {
    if (!isInitialized.current && singleInvoiceSelected && invoices.length > 0) {
      // Invoices have been fetched
      const firstInvoiceId: string = invoices[0]?.id || '';
      const invoice = invoices.find((invoice) => invoice.id === firstInvoiceId);
      setFormData(editCopyInvoice(getRequired('invoice', invoice)));
      setEditingId(firstInvoiceId);
      isInitialized.current = true;
      if (invoice) {
        setTimeout(() => setCurrentInvoiceIsEditable(invoiceIsEditable(invoice.status)), 0);
      }
    }
  }, [singleInvoiceSelected, invoices, formData]);

  useEffect(() => {
    if (!invoicesLoading && !singleInvoiceSelected && invoiceIsEditable(formData.status)) {
      setTimeout(() => setCurrentInvoiceIsEditable(true), 0);
    }
  }, [invoicesLoading, singleInvoiceSelected, formData]);

  useEffect(() => {
    if (shouldFocus) {
      if (isEditable('household') && householdInputRef.current) {
        setShouldFocusHousehold(true);
      } else if (isEditable('status') && statusInputRef.current) {
        setShouldFocusStatus(true);
      } else if (isEditable('tags') && tagInputRef.current) {
        setShouldFocusTag(true);
      }
      setTimeout(() => setShouldFocus(false), 0);
    } else if (shouldFocusHousehold && householdInputRef.current) {
      householdInputRef.current.focus();
      if (!invoiceIsEditable(formData.status)) {
        // This is used on a form that is not editable
        // Remove focus after focusing
        // Focus is first set to scroll the form into view
        // It is possible to set a ref on Container, and scroll to that, but that does not scroll completely to the top
        householdInputRef.current.blur();
      }
      setShouldFocusHousehold(false);
    } else if (shouldFocusStatus && statusInputRef.current) {
      statusInputRef.current.focus();
      setShouldFocusStatus(false);
    } else if (shouldFocusTag && tagInputRef.current) {
      tagInputRef.current.focus();
      setShouldFocusTag(false);
    } else if (shouldFocusAddLine && addLineButtonRef.current) {
      addLineButtonRef.current.focusVisible();
      setShouldFocusAddLine(false);
    } else if (shouldFocusProduct && focusLast(productInputRefs)) {
      setShouldFocusProduct(false);
    }
  }, [
    formData,
    isEditable,
    shouldFocus,
    shouldFocusHousehold,
    shouldFocusStatus,
    shouldFocusTag,
    shouldFocusProduct,
    shouldFocusAddLine,
  ]);

  useEffect(() => {
    if (settings?.defaultDueDays) {
      setTimeout(
        () =>
          setFormData((prev: FormInvoice) => ({
            ...prev,
            dueDate: getInitialDueDate(prev.generatedTime, settings?.defaultDueDays),
          })),
        0,
      );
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

  // Selects correct list when more than one is selected
  // Shows correct list and selected status when one is selected (if status is CREATED)
  const getStatusIntersection = (): InvoiceStatus[] => {
    if (selectedItems.length === 0) {
      // No items are selected from the list
      return getInvoiceStatusesFromCurrentStatus(formData.status, 'id');
    }

    let statuses: InvoiceStatus[] = [];
    const ids: Set<string> = new Set(selectedItems);

    invoices.forEach((invoice) => {
      if (ids.has(invoice.id)) {
        const newStatuses = getInvoiceStatusesFromCurrentStatus(invoice.status, 'id');
        statuses = statuses.length > 0 ? statuses.filter((item) => new Set(newStatuses).has(item)) : newStatuses;
      }
    });
    return statuses;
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
    let status = formData.status;
    if (!new Set(getStatusIntersection()).has(formData.status)) {
      status = InvoiceStatus.INVALID;
    }
    return {
      ...formData,
      status,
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
    setShouldFocusProduct(true);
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
    if (formData.lines.length === 1) {
      setShouldFocusAddLine(true);
    } else {
      setShouldFocusProduct(true);
    }
  };

  const resetForm = () => {
    setFormData({
      ...initialInvoice,
    });
    setComment('');
  };

  const clearForm = () => {
    resetForm();
    setEditingId(null);
    setErrors({});
    setShouldFocus(true);
  };

  const toInvoiceList = (): Row<InvoiceRow>[] => {
    return invoices
      ? invoices.map((invoice: Invoice) => {
          return {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            householdName: invoice.household?.name || '',
            address: getRequired('address', invoice.household?.address),
            status: t(invoice.status.labelKey),
            generatedDate: toLocalizedDate(invoice.generatedTime),
            dueDate: toLocalizedDate(invoice.dueDate),
            totalPrice: toLocalizedCurrency(invoice.totalPrice.value),
            lines: invoice.lines.map((l) => `${l.product?.name} x ${l.quantity}`),
            tags: invoice.tags ? invoice.tags.map((t) => t.name) : [],
            name: invoice.household?.name || '',
            actions: {
              view: false,
              edit: true,
              delete: false,
              doc: true,
            },
          };
        })
      : [];
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null, additionalMessage: null });
  };

  const closeSuccessSnackbar = () => {
    setSnackbar({ open: false, messageKey: '' });
  };

  const handleTagsChanged = (_type: ComponentType, name: string, value: Tag[]) => {
    handleReplaceArray(setFormData, name as keyof FormInvoice, value);
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    if (selectedItems.length == 0 && !calculatedFormData.household) {
      newErrors.household = true;
    }
    if (calculatedFormData.status === InvoiceStatus.INVALID) {
      newErrors.status = true;
    }
    if (!calculatedFormData.dueDate) {
      newErrors.dueDate = true;
    }
    if (selectedItems.length == 0 && (!calculatedFormData.lines || calculatedFormData.lines.length === 0)) {
      newErrors.lines = true;
    }
    calculatedFormData.lines?.forEach((line, idx) => {
      if (!line.product) {
        newErrors[`product-${idx}-productId`] = true;
      }
      if (!line.quantity) {
        newErrors[`product-${idx}-quantity`] = true;
      }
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
        setErrorDialog({
          open: true,
          messageKey: id ? 'invoices.error.update' : 'invoices.error.create',
          additionalMessage: null,
        });
        return;
      }

      if (id) {
        // Handle updated invoice
        setEditingId(null);
      }
      upsertArray(setInvoices, response.item);
      setSnackbar({
        open: true,
        messageKey: id ? 'invoices.success.update' : 'invoices.success.create',
        params: { updated: response.list.length, skipped: response.skippedList.length },
      });
      if (cleanup) {
        resetForm();
        setErrors({});
      }
    } catch (error) {
      setErrorDialog({
        open: true,
        messageKey: id ? 'invoices.error.update' : 'invoices.error.create',
        additionalMessage: null,
      });
      console.error('Failed to create/update invoice:', error);
    } finally {
      setIdDisabledRow(null);
      setSubmitting(false);
    }
  };

  const bulkUpdate = async (invoiceIds: string[]) => {
    setSubmitting(true);
    try {
      const response = await bulkUpdateInvoices(invoiceIds, calculatedFormData.status, comment);
      if (!response.ok) {
        const failures = response.list
          .map((invoice) => (invoice.invoiceNumber ? invoice.invoiceNumber : `ID:${invoice.id}`))
          .join(', ');
        setErrorDialog({ open: true, messageKey: 'invoices.error.bulk_update', additionalMessage: failures });
        if (response.list.length == 0) {
          // All failed
          return;
        }
      }

      // Update the invoices in the state
      response.list.forEach((invoice: Invoice) => {
        upsertArray(setInvoices, invoice);
      });

      setSnackbar({
        open: true,
        messageKey: 'invoices.success.bulk_update',
        params: { updated: response.list.length, skipped: response.skippedList.length },
      });
      resetForm();
      setErrors({});
    } catch (error) {
      setErrorDialog({ open: true, messageKey: 'invoices.error.bulk_update', additionalMessage: null });
      console.error('Failed to bulk update invoice(s):', error);
    } finally {
      setSubmitting(false);
      setSelectedItems([]);
      setClearSelected(true);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    closeErrorDialog();
    if (!validate()) return;
    if (bulkUpdateActive) {
      await bulkUpdate(selectedItems);
    } else {
      await upsert(calculatedFormData, editingId, true);
    }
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

  const handleView = (invoiceId: string) => {
    setCurrentInvoiceIsEditable(false);
    setFormData(editCopyInvoice(getRequired('invoiceId', getInvoice(invoiceId))));
    setEditingId(invoiceId);
    // Set focus to scroll to the top
    setShouldFocusHousehold(true);
  };

  const handleEdit = (invoiceId: string) => {
    setFormData(editCopyInvoice(getRequired('invoiceId', getInvoice(invoiceId))));
    setEditingId(invoiceId);
    setShouldFocus(true);
  };

  const getCanShowDoc = (invoiceId: string) => {
    return !!getInvoice(invoiceId)?.invoiceFilePath;
  };

  const handleShowDoc = (invoiceId: string) => {
    fetchPdfDocument(getRequired('invoiceId', getInvoice(invoiceId)).id, () => {
      setErrorDialog({ open: true, messageKey: 'invoices.error.document', additionalMessage: null });
    }).then((url) => setPdfDocumentUrl(url));
  };

  const handleLoadAll = () => {
    // setInitiallySelectedItems([]);
    navigate(`/invoices/`, { state: {} });
  };

  const onTableItemSelected = (invoiceIds: string[]) => {
    setEditingId(null);
    setClearSelected(false);
    setSelectedItems(invoiceIds);
    if (selectedItems.length === 0) {
      setFormData(initialInvoice);
    }
  };

  let header: string | null;
  if (editingId) {
    header =
      calculatedFormData.status && invoiceIsEditable(calculatedFormData.status)
        ? t('invoices.edit')
        : t('invoices.view');
  } else if (bulkUpdateActive) {
    header = t('invoices.bulk_edit');
  } else {
    header = t('invoices.register');
  }

  return (
    <Container maxWidth="lg">
      <PointerEventsCapturer captureEvents={isLoadError} />
      <Header
        isLoading={isLoading}
        isError={isLoadError}
        titleKey="invoices.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={isLoadError || !currentInvoiceIsEditable}>
        <PointerEventsCapturer captureEvents={!currentInvoiceIsEditable} />
        <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
          {header}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField
                name="invoice_number"
                label={
                  bulkUpdateActive
                    ? t('invoices.form.invoice_no')
                    : RequiredLabel({ label: t('invoices.form.invoice_no') })
                }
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
                  label={
                    bulkUpdateActive
                      ? t('invoices.form.household')
                      : RequiredLabel({ label: t('invoices.form.household') })
                  }
                  error={selectedItems.length === 0 && !!errors.household}
                  helperText={errors.household ? t('common.required') : ''}
                  name="household"
                  inputRef={householdInputRef}
                  // The first autoFocus field
                  // Autofocus only works when a page is initialized for the first time
                  autoFocus={true}
                  disabled={!isEditable('household')}
                />
              </FormControl>
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <Selector<InvoiceStatus>
                name="status"
                current={calculatedFormData.status}
                labelKey={'invoices.form.status'}
                required
                inputRef={statusInputRef}
                error={!!errors.status}
                helperText={errors.status ? t('common.required') : ''}
                selectables={getStatusIntersection()}
                onChange={handleInputChange}
                disabled={!isEditable('status')}
                // The second autoFocus field
                // Do not set this is household is active, as it will override the first autoFocus field
                autoFocus={!isEditable('household')}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <DateTimePicker
                label={bulkUpdateActive ? t('invoices.form.date') : RequiredLabel({ label: t('invoices.form.date') })}
                value={calculatedFormData.generatedTime}
                onChange={handleDateChange('generatedDate')}
                disabled={true}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    readOnly: true,
                    disabled: true,
                  },
                }}
                slots={{ openPickerIcon: () => null }}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <DatePicker
                name="dueDate"
                label={
                  bulkUpdateActive ? t('invoices.form.due_date') : RequiredLabel({ label: t('invoices.form.due_date') })
                }
                value={calculatedFormData.dueDate}
                onChange={handleDateChange('dueDate')}
                disabled={!isEditable('dueDate')}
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
                disabled={!isEditable('tags')}
                inputRef={tagInputRef}
                // The third autoFocus field
                // Do not set this is household or status is active, as it will override the first autoFocus fields
                autoFocus={!isEditable('household') && !isEditable('status')}
              />
            </Grid>
          </Grid>
          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
            {bulkUpdateActive
              ? t('invoices.form.invoice_lines.header')
              : RequiredLabel({ label: t('invoices.form.invoice_lines.header') })}
          </Typography>
          {selectedItems.length === 0 && errors.lines && calculatedFormData.lines.length === 0 && (
            <Typography variant="caption" sx={{ color: REQUIRED_COLOR, mb: 2, display: 'block' }}>
              {t('common.required')}
            </Typography>
          )}
          {calculatedFormData.lines.map((line, index) => {
            return (
              <Grid container key={line.id} spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 8, sm: 4 }}>
                  <FormControl fullWidth sx={{ flexGrow: 1 }} error={!!errors[`product-${index}-productId`]}>
                    <SearchableSelect
                      name={`product`}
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
                      label={t('invoices.form.invoice_lines.product')}
                      error={!!errors[`product-${index}-productId`]}
                      helperText={errors[`product-${index}-productId`] ? t('common.required') : ''}
                      inputRef={handleProductRef(index)}
                      disabled={!isEditable(`product`)}
                    />
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 2, sm: 1 }}>
                  <TextField
                    name="quantity"
                    label={RequiredLabel({ label: t('invoices.form.invoice_lines.quantity') })}
                    value={line.quantity}
                    onChange={(e) => handleInvoiceLineChange(index, 'quantity', Number(e.target.value))}
                    slotProps={{
                      htmlInput: {
                        min: 1,
                      },
                    }}
                    type="number"
                    error={!!errors[`product-${index}-quantity`]}
                    helperText={errors[`product-${index}-quantity`] ? t('common.required') : ''}
                    disabled={!isEditable(`quantity`)}
                  />
                </Grid>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <ReadOnlyCurrency labelKey="invoices.form.invoice_lines.total_price" value={line.totalPrice} />
                </Grid>
                {/* flex will center the switch vertically */}
                <Grid sx={{ display: 'flex' }}>
                  <Tooltip title={t('invoices.form.invoice_lines.delete_tooltip')}>
                    <IconButton
                      onClick={() => removeProductLine(index)}
                      sx={{ ml: 1 }}
                      disabled={!isEditable(`delete`)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>
            );
          })}
          <Grid container spacing={2}>
            <Grid>
              <Button
                name="add_line"
                variant="outlined"
                startIcon={<AddIcon />}
                color="primary"
                onClick={addProductLine}
                sx={{ mb: 2 }}
                disabled={!isEditable(`add_line`)}
                action={addLineButtonRef}
              >
                {t('invoices.form.invoice_lines.add')}
              </Button>
            </Grid>
            <Grid>
              <Button
                name="clear_line"
                variant="outlined"
                color="secondary"
                sx={{ mb: 2 }}
                onClick={clearLastLine}
                disabled={!isEditable(`clear_line`) || calculatedFormData.lines.length === 0}
              >
                {t('invoices.form.invoice_lines.clear')}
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

          <Grid container spacing={2} sx={{ mt: -6 }}>
            <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
              <Button
                onClick={() => setCommentExpanded(!commentExpanded)}
                startIcon={
                  <ExpandMoreIcon
                    sx={{
                      transform: commentExpanded && isEditable('comment') ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s',
                    }}
                  />
                }
                disabled={!isEditable('comment')}
                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
              >
                {editingId !== null || bulkUpdateActive
                  ? t('invoices.form.update_comment')
                  : t('invoices.form.create_comment')}
              </Button>
              <Collapse in={commentExpanded && isEditable('comment')}>
                <TextField
                  name="comment"
                  label={
                    editingId !== null || bulkUpdateActive
                      ? t('invoices.form.update_comment')
                      : t('invoices.form.create_comment')
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  fullWidth
                  multiline
                  rows={4}
                  disabled={!isEditable('comment')}
                  sx={{ mt: 1 }}
                />
              </Collapse>
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid>
              <SpinnerButton
                name={'save'}
                label={
                  bulkUpdateActive
                    ? t('invoices.form.update_bulk')
                    : editingId === null
                      ? t('invoices.form.create')
                      : t('invoices.form.update')
                }
                busy={submitting}
              />
            </Grid>
            <Grid>
              <Button name="clear" variant="outlined" color="secondary" onClick={clearForm}>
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
          isDisabled={isLoadError}
          idDisabledRow={idDisabledRow}
          isRowSelectable={true}
          onSelected={onTableItemSelected}
          clearSelected={clearSelected}
          canLoadAll={initiallyLimited}
          onLoadAll={handleLoadAll}
          loadingButtonEnabled={initiallyLimited}
          canView={() => !bulkUpdateActive}
          onView={handleView}
          canEdit={() => !bulkUpdateActive}
          onEdit={handleEdit}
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

      <ErrorDialog
        errorKey={errorDialog.messageKey}
        additionalMessage={errorDialog.additionalMessage}
        openDialog={errorDialog.open}
        onClose={closeErrorDialog}
      />

      <SnackbarInfo
        msgKey={snackbar.messageKey}
        params={snackbar.params}
        openDialog={snackbar.open}
        onClose={closeSuccessSnackbar}
      />
    </Container>
  );
};

export default Invoices;
