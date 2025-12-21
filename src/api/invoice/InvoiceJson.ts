import Invoice from '../../model/Invoice.ts';
import InvoiceLineJson, { fromInvoiceLineArray, InvoiceLineJsonOut, toInvoiceLineArray } from './InvoiceLineJson.ts';
import TagJson, { fromTagArray, toTagArray } from '../tag/TagJson.ts';
import { dateToString, parseDate } from '../../utils/dateUtils.ts';
import HouseholdJson, { toHousehold } from '../household/HouseholdJson.ts';
import { currencyFromString } from '../../model/Currency.ts';
import InvoiceStatus from '../../model/InvoiceStatus.ts';
import { createDecimalNumber } from '../../model/DecimalNumber.ts';
import { getRequired } from '../../utils/propertyUtil.ts';

interface InvoiceJson {
  id: string;
  invoice_number: number;
  status: string;
  generated_date: string;
  due_date: string;
  finalized_date: string;
  household: HouseholdJson;
  invoice_file_path: string;
  price: string;
  tax: string;
  total_price: string;
  currency: string;
  invoice_lines: InvoiceLineJson[];
  tags: TagJson[];
}

interface InvoiceJsonOut {
  status: string;
  generated_date: string;
  due_date: string;
  finalized_date: string | null;
  household_id: string;
  currency: string;
  invoice_lines: InvoiceLineJsonOut[];
  tags: TagJson[];
}

const toInvoice = (json: InvoiceJson): Invoice => {
  return {
    id: json.id,
    invoiceNumber: json.invoice_number !== undefined && json.invoice_number !== null ? json.invoice_number : 0,
    status: InvoiceStatus[json.status as keyof typeof InvoiceStatus],
    generatedTime: getRequired<Date>('generated_date', parseDate(json.generated_date)),
    dueDate: getRequired<Date>('due_date', parseDate(json.due_date)),
    finalizedDate: parseDate(json.finalized_date),
    household: toHousehold(json.household),
    invoiceFilePath: json.invoice_file_path,
    price: createDecimalNumber(json.price),
    tax: createDecimalNumber(json.tax),
    totalPrice: createDecimalNumber(json.total_price),
    currency: currencyFromString(json.currency),
    lines: toInvoiceLineArray(json.invoice_lines),
    tags: toTagArray(json.tags),
  };
};

const fromInvoice = (invoice: Invoice): InvoiceJsonOut => {
  return {
    status: invoice.status.value,
    generated_date: invoice.generatedTime.toISOString(),
    due_date: invoice.dueDate.toISOString(),
    finalized_date: dateToString(invoice.finalizedDate),
    household_id: invoice.household.id,
    currency: invoice.currency.value,
    invoice_lines: fromInvoiceLineArray(invoice.lines),
    tags: fromTagArray(invoice.tags),
  };
};

export { toInvoice, fromInvoice };
