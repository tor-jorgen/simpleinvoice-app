import React, { ChangeEvent, SubmitEvent, use, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Container,
  FormControlLabel,
  Grid,
  SelectChangeEvent,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import TagControl from '../components/TagControl.tsx';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import { handleAddToStateArray, handleReplaceArray, handleUpdate, upsertArray } from '../utils/stateUtils.ts';
import useProducts, { deleteProduct, upsertProducts } from '../api/product/product.ts';
import IntegerField from '../components/IntegerField.tsx';
import DecimalField from '../components/DecimalField.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import DeleteDialog from '../components/DeleteDialog.tsx';
import RequiredLabel from '../components/RequiredLabel.tsx';
import ErrorCode from '../model/ErrorCodes.ts';
import Selector from '../components/Selector.tsx';
import Currency, { getCurrencies } from '../model/Currency.ts';
import { isObjNull } from '../utils/objUtils.ts';
import { Align } from '../components/Align.ts';
import Product, { editCopyProduct } from '../model/Product.ts';
import Tag from '../model/Tag.ts';
import Identifiable from '../model/Identifiable.ts';
import DeleteDialogDef from '../model/DeleteDialogDef.ts';
import DialogDef from '../model/DialogDef.ts';
import { ComponentType } from '../components/ComponentType.ts';
import DecimalNumber, { createDecimalNumber, zero } from '../model/DecimalNumber.ts';
import Decimal from 'decimal.js';
import SettingsContext from '../store/SettingsContext.tsx';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import Header from '../components/Header.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';
import { parseInteger } from '../utils/numberUtils.ts';
import { getRequired } from '../utils/propertyUtil.ts';
import { apiHasError } from '../api/api.ts';
import CollapsibleTextField from '../components/CollapsibleTextField.tsx';

const columns: Column[] = [
  {
    id: 'code',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.code',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'name',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.name',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'quantity',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.quantity',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'price',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.price',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'currency',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.currency',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'taxPercentage',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.tax_percentage',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'totalPrice',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.total_price',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'tags',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'products.table.tags',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'active',
    type: CellType.SWITCH,
    disablePadding: false,
    label: 'products.table.active',
    align: Align.LEFT,
    filterable: true,
    tooltips: { on: 'products.table.active_tooltip', off: 'products.table.inactive_tooltip' },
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

interface ProductRow extends Identifiable {
  id: string;
  code: string;
  name: string;
  quantity: number;
  price: string;
  currency: string;
  taxPercentage: string;
  totalPrice: string;
  inactive: boolean;
  tags: string[];
}

interface ErrorDef {
  name?: boolean;
  code?: boolean;
  price?: boolean;
  quantity?: boolean;
  totalPrice?: boolean;
}

const initialDeleteDialog = { open: false, id: null, name: null };

const NO_OF_ROWS_PER_PAGE = 'products.noOfRowsPerPage';

function Products() {
  const { t } = useTranslation();
  const { settings, loading: settingsLoading, loadError: settingsLoadError } = use(SettingsContext);

  const initialProduct: Product = {
    id: '',
    code: '',
    name: '',
    quantity: 1,
    price: zero(),
    currency: settings?.defaultCurrency ?? Currency.NONE,
    taxPercentage: settings?.defaultTaxPercentage ?? zero(),
    totalPrice: zero(),
    tags: [],
    inactive: false,
  };

  const {
    values: products,
    loading: productsLoading,
    error: productsLoadError,
    setValues: setProducts,
  } = useProducts(false);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Product>(initialProduct);
  const [comment, setComment] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<ErrorDef>({});
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogDef>(initialDeleteDialog);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [idDisabledRow, setIdDisabledRow] = useState<string | null>(null);
  const [shouldFocusCode, setShouldFocusCode] = useState<boolean>(true);
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });
  const noOfRosPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);
  const [commentExpanded, setCommentExpanded] = useState(false);

  const focusCode = () => {
    if (codeInputRef.current) {
      codeInputRef.current.focus();
    }
  };

  useEffect(() => {
    if (shouldFocusCode && codeInputRef.current) {
      focusCode();
      setShouldFocusCode(false);
    }
  }, [shouldFocusCode]);

  // Calculate total price for the product
  const calculateFormData = (): Product => {
    const taxDecimal: Decimal = formData.taxPercentage?.value ? formData.taxPercentage.value.div(100) : Decimal(0);
    const price: Decimal = formData.price?.value ?? Decimal(0);
    const totalPrice: Decimal = price.mul(taxDecimal.add(1));
    return {
      ...formData,
      totalPrice: createDecimalNumber(totalPrice),
    };
  };

  const calculatedFormData: Product = calculateFormData();

  const isLoadError = productsLoadError || settingsLoadError;
  const isLoading = productsLoading || settingsLoading;

  const toProductList = (): Row<ProductRow>[] => {
    return products
      ? products.map((product: Product) => {
          return {
            id: product.id,
            code: product.code,
            name: product.name,
            quantity: product.quantity,
            price: product.price.displayValue,
            currency: t(product.currency.symbolLabelKey),
            taxPercentage: product.taxPercentage.displayValue,
            totalPrice: product.totalPrice.displayValue,
            inactive: product.inactive,
            tags: product.tags.map((tag: Tag) => tag.name),
            actions: {
              view: false,
              edit: true,
              delete: true,
              doc: false,
            },
          };
        })
      : [];
  };

  const validate = () => {
    const newErrors: ErrorDef = {};
    if (!formData.code) newErrors.code = true;
    if (!formData.name) newErrors.name = true;
    if (!String(formData.price)) newErrors.price = true;
    if (!String(formData.quantity)) newErrors.quantity = true;
    setErrors(newErrors);
    return isObjNull(newErrors);
  };

  const upsert = async (product: Product, id: string | null, cleanup: boolean) => {
    setIdDisabledRow(id);
    try {
      const response = await upsertProducts(product, id, comment);
      if (!response.ok) {
        setErrorDialog({ open: true, messageKey: id ? 'products.error.update' : 'products.error.create' });
        return;
      }

      if (selectedItems.length > 0 && !id) {
        // A new product was saved and the products to show were restricted initially, so add to the restricted list
        handleAddToStateArray(setSelectedItems, response.item.id);
      }

      if (id) {
        setEditingId(null);
      }

      upsertArray(setProducts, response.item);
      if (cleanup) {
        setFormData(initialProduct);
        setShouldFocusCode(true);
        setErrors({});
      }
    } catch (error) {
      console.error('Failed to create/update product:', error);
      setErrorDialog({ open: true, messageKey: id ? 'products.error.update' : 'products.error.create' });
    } finally {
      setIdDisabledRow(null);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    closeErrorDialog();
    if (!validate()) return;
    await upsert(formData, editingId, true);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent) => {
    handleUpdate(setFormData, e.target.name as keyof Product, e.target.value);
  };

  const handleNumberInputChange = (_type: ComponentType, name: string, value: number) => {
    handleUpdate(setFormData, name as keyof Product, value);
  };

  const handleDecimalNumberInputChange = (_type: ComponentType, name: string, value: DecimalNumber) => {
    handleUpdate(setFormData, name as keyof Product, value);
  };

  const handleCurrencyChange = (name: string, currency: Currency) => {
    handleUpdate(setFormData, name as keyof Product, currency);
  };

  const getProduct = (id: string) => {
    return products.find((product) => product.id === id);
  };

  const handleEdit = (id: string) => {
    setFormData(editCopyProduct(getRequired('product', getProduct(id))));
    setComment('');
    setCommentExpanded(false);
    setEditingId(id);
    setShouldFocusCode(true);
  };

  const handleClear = () => {
    setFormData(initialProduct);
    setComment('');
    setCommentExpanded(false);
    setEditingId(null);
    setErrors({});
    setShouldFocusCode(true);
  };

  const handleListActiveToggle = (id: string) => {
    const product = getRequired('product', getProduct(id));
    const updated = { ...product, inactive: !product.inactive };
    // Cleanup if we updated the one we are editing (editingId === id)
    upsert(updated, id, editingId === id).then();
  };

  const handleDelete = async (message?: string) => {
    if (!deleteDialog.id) return;
    const response = await deleteProduct(deleteDialog.id, message);
    if (response.ok) {
      setProducts(products.filter((product) => product.id !== deleteDialog.id));
      setFormData(initialProduct);
      setEditingId(null);
      setShouldFocusCode(true);
    } else if (apiHasError(response, ErrorCode.FOREIGN_KEY_VIOLATION)) {
      setErrorDialog({ open: true, messageKey: 'products.delete.failed_foreign_key' });
    } else {
      setErrorDialog({ open: true, messageKey: 'products.delete.failed' });
    }
    setDeleteDialog(initialDeleteDialog);
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const openDeleteDialog = (id: string, name: string) => {
    setDeleteDialog({ open: true, id, name });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog(initialDeleteDialog);
  };

  const handleTagsChanged = (_type: ComponentType, name: string, value: Tag[]) => {
    handleReplaceArray(setFormData, name as keyof Product, value);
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
        titleKey="products.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={isLoadError}>
        <Typography variant="h5" sx={{ mb: 4 }} gutterBottom>
          {editingId === null ? t('products.register') : t('products.edit')}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid container size={{ xs: 12, sm: 12 }}>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField
                  name="code"
                  label={RequiredLabel({ label: t('products.form.code') })}
                  value={calculatedFormData.code}
                  onChange={handleInputChange}
                  fullWidth
                  error={!!errors.code}
                  helperText={errors.code ? t('common.required') : ''}
                  inputRef={codeInputRef}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  name="name"
                  label={RequiredLabel({ label: t('products.form.name') })}
                  value={calculatedFormData.name}
                  onChange={handleInputChange}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name ? t('common.required') : ''}
                />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <IntegerField
                  name="quantity"
                  labelKey={'products.form.quantity'}
                  required
                  value={calculatedFormData.quantity}
                  _minValue={1}
                  maxLength={6}
                  error={!!errors.quantity}
                  helperText={errors.quantity ? t('common.required') : t('products.form.quantity_help')}
                  onChange={handleNumberInputChange}
                />
              </Grid>
            </Grid>
            <Grid container size={{ xs: 12, sm: 12 }} sx={{ mb: 2 }}>
              <Grid size={{ xs: 4, sm: 2 }}>
                <DecimalField
                  name="price"
                  labelKey={'products.form.price'}
                  required
                  value={calculatedFormData.price}
                  maxLength={10}
                  error={!!errors.price}
                  helperText={errors.price ? t('common.required') : ''}
                  onChange={handleDecimalNumberInputChange}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Selector
                  name="currency"
                  current={calculatedFormData.currency}
                  labelKey={'products.form.currency'}
                  required
                  selectables={getCurrencies()}
                  onChange={handleCurrencyChange}
                />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <DecimalField
                  name="taxPercentage"
                  labelKey={'products.form.tax_percentage'}
                  value={calculatedFormData.taxPercentage}
                  maxLength={10}
                  // error={!!errors.taxPercentage}
                  // helperText={errors.taxPercentage ? t('common.required') : ''}
                  onChange={handleDecimalNumberInputChange}
                />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <DecimalField
                  name="totalPrice"
                  labelKey={'products.form.total_price'}
                  value={calculatedFormData.totalPrice}
                  disabled
                  maxLength={10}
                  error={!!errors.totalPrice}
                  helperText={errors.totalPrice ? t('common.required') : ''}
                  onChange={handleDecimalNumberInputChange}
                />
              </Grid>
            </Grid>
            <Grid size={{ xs: 14, sm: 7 }} sx={{ mt: 2 }}>
              <TagControl
                name="tags"
                label={t('products.form.tags')}
                selectedTags={calculatedFormData.tags}
                onChange={handleTagsChanged}
              />
            </Grid>
            <Grid>
              <FormControlLabel
                control={
                  <Switch
                    name={'inactive'}
                    checked={calculatedFormData.inactive}
                    onChange={handleInputChange}
                    color="primary"
                  />
                }
                label={t('products.form.inactive')}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12 }}>
              <CollapsibleTextField
                value={comment}
                onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                onTextChanged={setComment}
                expanded={commentExpanded}
                label={editingId !== null ? t('products.form.update_comment') : t('products.form.create_comment')}
                rows={4}
              />
            </Grid>
          </Grid>

          <Grid sx={{ mt: 2, gap: 2 }}>
            <Button variant="contained" color="primary" type="submit" sx={{ mr: 2 }}>
              {editingId === null ? t('products.form.create') : t('products.form.update')}
            </Button>
            <Button variant="outlined" color="secondary" onClick={handleClear}>
              {t('buttons.clear')}
            </Button>
          </Grid>
        </form>
      </OpaqueBox>

      <Box sx={{ mx: 'auto', mt: 2 }}>
        <EnhancedTable
          header={t('products.table.header.title')}
          columns={columns}
          rows={toProductList()}
          shouldFilterActive={true}
          activeColumnNane={'inactive'}
          activeColumnIsNegated={true}
          initialOrderBy={'name'}
          initialOrder={Order.ASCENDING}
          isDisabled={isLoadError}
          idDisabledRow={idDisabledRow}
          canEdit={() => true}
          onEdit={handleEdit}
          canDelete={() => true}
          onDelete={openDeleteDialog}
          onActivateToggle={handleListActiveToggle}
          onSelected={() => {}}
          defaultRowPerPage={noOfRosPerPage}
          onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
        />
      </Box>

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />

      <DeleteDialog
        what={deleteDialog.name || ''}
        openDialog={deleteDialog.open}
        onClose={closeDeleteDialog}
        onDelete={handleDelete}
      />
    </Container>
  );
}

export default Products;
