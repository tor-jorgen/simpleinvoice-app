import Identifiable from './Identifiable.ts';
import InvoiceStatus from './InvoiceStatus.ts';
import Currency from './Currency.ts';
import InvoiceLine from './InvoiceLine.ts';
import Tag from './Tag.ts';
import Household from './Household.ts';
import DecimalNumber from './DecimalNumber.ts';

interface Invoice extends Identifiable {
  id: string;
  invoiceNumber: number;
  status: InvoiceStatus;
  generatedTime: Date;
  dueDate: Date;
  finalizedDate: Date | null;
  household: Household;
  invoiceFilePath: string | null;
  price: DecimalNumber;
  tax: DecimalNumber;
  totalPrice: DecimalNumber;
  currency: Currency;
  lines: InvoiceLine[];
  tags: Tag[];
}

/**
 * Copy the properties that can be edited
 * @param invoice the object to copy
 */
const editCopyInvoice = (invoice: Invoice): Invoice => {
  return {
    ...invoice,
    generatedTime: new Date(invoice.generatedTime),
    dueDate: new Date(invoice.dueDate),
    finalizedDate: invoice.finalizedDate ? new Date(invoice.finalizedDate) : null,
    lines: invoice.lines.map((line) => {
      return { ...line };
    }),
  };
};

const invoiceIsEditable = (status: InvoiceStatus | undefined) => {
  return status === InvoiceStatus.CREATED || status === InvoiceStatus.DELIVERED;
};

export default Invoice;
export { editCopyInvoice, invoiceIsEditable };
