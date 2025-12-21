import Tag from './Tag.ts';
import InvoiceLine from './InvoiceLine.ts';
import DecimalNumber from './DecimalNumber.ts';

export default interface InvoiceData {
  dueDate: Date;
  tags: Tag[];
  lines: InvoiceLine[];
  totalPrice: DecimalNumber;
  householdIds: string[];
  sendEmail: boolean;
}
