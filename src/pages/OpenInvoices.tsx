import React, { useState } from 'react';
import { Box, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import EnhancedTable, { CellType, Column, Order, Row } from '../components/enhancedtable';
import useInvoices from '../api/invoice/invoice.ts';
import PdfDialog, { fetchPdfDocument } from '../components/pdfdialog';
import ErrorDialog from '../components/ErrorDialog.tsx';
import { toLocalizedCurrency, toLocalizedDate } from '../utils/localUtils.ts';
import { Align } from '../components/Align.ts';
import DialogDef from '../model/DialogDef.ts';
import Invoice from '../model/Invoice.ts';
import Identifiable from '../model/Identifiable.ts';
import InvoiceLine from '../model/InvoiceLine.ts';
import Tag from '../model/Tag.ts';
import Header from '../components/Header.tsx';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import { parseInteger } from '../utils/numberUtils.ts';

const NO_OF_ROWS_PER_PAGE = 'open_invoices.noOfRowsPerPage';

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
    label: 'open_invoices.table.invoice_no',
    align: Align.RIGHT,
    filterable: true,
  },
  {
    id: 'householdName',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.household',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'address',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.address',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'status',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.status',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'generatedDate',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.generated_time',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'dueDate',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.due_date',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'lines',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.products',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'totalPrice',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.total_price',
    align: Align.RIGHT,
    filterable: true,
  },
  {
    id: 'tags',
    type: CellType.TEXT,
    disablePadding: false,
    label: 'open_invoices.table.tags',
    align: Align.LEFT,
    filterable: true,
  },
  {
    id: 'actions',
    type: CellType.ACTIONS,
    disablePadding: false,
    label: 'open_invoices.table.actions',
    align: Align.LEFT,
    filterable: false,
  },
];

export default function OpenInvoices() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: null });
  const [pdfDocumentUrl, setPdfDocumentUrl] = useState<string | null>(null);

  const { values: invoices, loading: isLoading, error: isLoadError } = useInvoices(true, false);

  const noOfRowsPerPage = parseInteger(localStorage.getItem(NO_OF_ROWS_PER_PAGE), 50);
  const bulkUpdateActive = selectedItems.length > 0;

  interface InvoiceRow extends Identifiable {
    id: string;
    invoiceNumber: number;
    householdName: string;
    address: string;
    status: string;
    generatedDate: string;
    dueDate: string;
    totalPrice: string;
    lines: string[];
    tags: string[];
    actions: {
      edit: boolean;
      delete: boolean;
      doc: boolean;
    };
  }

  const toInvoiceLines = (): Row<InvoiceRow>[] => {
    return invoices
      ? invoices.map((invoice: Invoice) => {
          return {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            householdName: invoice.household.name || '',
            address: invoice.household.address,
            status: t(invoice.status.labelKey),
            generatedDate: toLocalizedDate(invoice.generatedTime),
            dueDate: toLocalizedDate(invoice.dueDate),
            totalPrice: toLocalizedCurrency(invoice.totalPrice.value),
            lines: invoice.lines.map((line: InvoiceLine) => `${line.product.name} x ${line.quantity}`),
            tags: invoice.tags.map((t: Tag) => t.name),
            name: invoice.household.name || '',
            inactive: invoice.household.inactive,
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

  const handleEdit = (invoiceId: string) => {
    navigate(`/invoices/${invoiceId}`, { state: { ids: [invoiceId] } });
  };

  const handleShowDoc = (invoiceId: string) => {
    fetchPdfDocument(invoiceId, () => {
      setErrorDialog({ open: true, messageKey: 'invoices.error.document' });
    }).then((url: string | null) => setPdfDocumentUrl(url));
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: null });
  };

  const handleChangedDefaultNoOfRows = (rows: number) => {
    localStorage.setItem(NO_OF_ROWS_PER_PAGE, rows.toString(10));
  };

  const onTableItemSelected = (invoiceIds: string[]) => {
    setSelectedItems(invoiceIds);
  };

  const handleBulkEdit = () => {
    navigate('/invoices', { state: { ids: selectedItems } });
  };

  return (
    <Container maxWidth="lg">
      <PointerEventsCapturer captureEvents={isLoadError} />
      <Header
        isLoading={isLoading}
        isError={isLoadError}
        titleKey="open_invoices.title"
        errorKey={'common.error.server_unavailable'}
      />
      <Box sx={{ mx: 'auto', mt: 2 }}>
        <EnhancedTable
          header={t('invoices.table.header.title')}
          columns={columns}
          rows={toInvoiceLines()}
          initialOrderBy={'invoiceNumber'}
          initialOrder={Order.DESCENDING}
          isDisabled={isLoadError}
          isRowSelectable={true}
          onSelected={onTableItemSelected}
          canBulkEdit={true}
          bulkEditButtonLabel={'invoices.form.update_bulk'}
          onBulkEdit={handleBulkEdit}
          canView={() => !bulkUpdateActive}
          onView={handleEdit}
          canEdit={() => !bulkUpdateActive}
          onEdit={handleEdit}
          canShowDoc={() => true}
          onShowDoc={handleShowDoc}
          defaultRowPerPage={noOfRowsPerPage}
          onChangedDefaultRowsPerPage={handleChangedDefaultNoOfRows}
          shouldFocusFilter={true}
          viewTooltipKey={'open_invoices.table.view_tooltip'}
          editTooltipKey={'open_invoices.table.edit_tooltip'}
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
}
