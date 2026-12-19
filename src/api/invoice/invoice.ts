import API_BASE_URL, { ApiResult, getItems, getResultTemplate, upsertItem, useData, UseDataResult } from '../api.ts';
import Invoice from '../../model/Invoice.ts';
import InvoiceJson, { fromInvoice, toInvoice } from './InvoiceJson.ts';
import InvoiceLine from '../../model/InvoiceLine.ts';
import { useCallback } from 'react';
import InvoiceData from '../../model/InvoiceData.ts';
import EmailData from '../../model/EmailData.ts';
import InvoiceStatus from '../../model/InvoiceStatus.ts';

/**
 * Get invoice
 *
 * @param activeOnly only get active invoices
 * @param _openOnly currently not in use
 * @param ids the IDs of the invoices til get. Note that `ids` has a default value of `null`, not `[]`, as `ids` is
 * used in a dependency array, and `[]` will change on every render and will cause endless calls to the API
 */
const getInvoices = async (activeOnly = false, _openOnly = false, ids: string[] | null = null) => {
  return getItems('invoices', 'invoices', 'data', toInvoice, activeOnly, ids);
};
/**
 * Create/update an invoice
 *
 * @param invoice the new/updated invoice
 * @param id the ID of the invoice if this is an update
 * @param message a message describing the upsert (optional)
 */
const upsertInvoice = async (
  invoice: Invoice,
  id: string | null,
  message: string | null = null,
): Promise<ApiResult<Invoice>> => {
  return upsertItem('invoices', 'invoices', invoice, fromInvoice, toInvoice, id, message);
};

interface GenerateInvoiceResult {
  invoice_ids: string[];
}

/**
 * Generate invoices
 *
 * Calculations of totals and tax will be done on the server
 * @param invoiceData data about the invoice to generate
 * @param email data about emails to send
 * @param message optional message to describe the generation
 */
const generateInvoices = async (invoiceData: InvoiceData, email: EmailData, message: string | null = null) => {
  const json = {
    due_date: invoiceData.dueDate.toISOString(),
    price: 0,
    tax: 0,
    total_price: 0,
    currency: 'NONE', // TODO: Set this in the app
    invoice_lines: invoiceData.lines.map((line: InvoiceLine, index: number) => ({
      line_number: index + 1,
      product_id: line.product.id,
      quantity: line.quantity,
      price: 0,
      tax: 0,
      total_price: 0,
      currency: line.currency.value,
    })),
    household_ids: invoiceData.householdIds,
    tags: invoiceData.tags,
    email: invoiceData.sendEmail
      ? {
          subject: email.subject,
          text: email.text,
        }
      : null,
    message,
  };

  const result = getResultTemplate();
  try {
    const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(json),
    });
    result.status = response.status;
    result.statusText = response.statusText;
    if (response.ok) {
      const json: GenerateInvoiceResult = await response.json();
      result.list = json.invoice_ids; // TODO: Changed from invoiceIds to list
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorText = errorText;
      console.error('Failed to generate invoices!: ', errorText);
    }
  } catch (e) {
    console.error('Failed to generate invoices!: ', e);
    result.ok = false;
  }
  return result;
};

const fetchInvoiceDocument = async (id: string): Promise<ApiResult<string>> => {
  const result: ApiResult<string> = getResultTemplate();
  try {
    const response = await fetch(`${API_BASE_URL}/invoices/${id}/document`, {
      method: 'GET',
      headers: {
        Accept: 'application/pdf',
      },
    });
    result.status = response.status;
    result.statusText = response.statusText;
    if (response.ok) {
      const blob: Blob = await response.blob();
      result.item = URL.createObjectURL(blob);
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorText = errorText;
      console.error('Failed to fetch document for invoice with id: ', id, ', response: ', response);
    }
  } catch (error) {
    console.error('Failed to fetch document for invoice with id: ', id, ', error: ', error);
    result.ok = false;
  }
  return result;
};

interface InvoiceBulkUpdateResult {
  updated_invoices: InvoiceJson[];
  failed_invoices: InvoiceJson[];
  skipped_invoices: InvoiceJson[];
}

/**
 * Bulk update invoices
 *
 * @param ids the IDs of the invoices to bulk update
 * @param status the status to set (optional, since we will add more options later)
 * @param message a message describing the bulk update (optional)
 */
const bulkUpdateInvoices = async (
  ids: string[] | null,
  status: InvoiceStatus | null,
  message: string | null = null,
) => {
  const json = {
    invoice_ids: ids,
    status: status?.value,
    message,
  };

  const result = getResultTemplate<Invoice>();
  try {
    const response = await fetch(`${API_BASE_URL}/invoices/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(json),
    });
    result.status = response.status;
    result.statusText = response.statusText;
    if (response.ok) {
      const json: InvoiceBulkUpdateResult = await response.json();
      result.list = json.updated_invoices.map((invoice: InvoiceJson) => toInvoice(invoice));
      result.errorList = json.failed_invoices.map((invoice: InvoiceJson) => toInvoice(invoice));
      result.skippedList = json.skipped_invoices.map((invoice: InvoiceJson) => toInvoice(invoice));
      if (result.errorList.length > 0) {
        console.error('Failed to bulk update the following invoices: ', result.errorList);
      }
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorText = errorText;
      console.error('Failed to bulk update invoices!: ', errorText);
    }
  } catch (e) {
    console.error('Failed to bulk update invoices!: ', e);
    result.ok = false;
  }
  return result;
};

const useInvoices = (activeOnly: boolean, _openOnly: boolean, ids: string[] | null = null): UseDataResult<Invoice> => {
  const getWrapper = useCallback(
    (activeOnly: boolean, _openOnly: boolean, ids: string[] | null) => getInvoices(activeOnly, _openOnly, ids),
    [],
  );

  return useData(activeOnly, getWrapper, _openOnly, ids);
};

export default useInvoices;
export { getInvoices, upsertInvoice, generateInvoices, fetchInvoiceDocument, bulkUpdateInvoices };
