import { currencyFromString } from '../../model/Currency.ts';
import InvoiceLine from '../../model/InvoiceLine.ts';
import ProductJson, { toProduct } from '../product/ProductJson.ts';
import { stripEmpty } from '../api.ts';
import { createDecimalNumber } from '../../model/DecimalNumber.ts';
import { getRequired } from '../../utils/propertyUtil.ts';

interface InvoiceLineJson {
  id: string;
  line_number: number;
  product: ProductJson;
  quantity: number;
  price: string;
  tax: string;
  total_price: string;
  currency: string;
}

interface InvoiceLineJsonOut {
  id: string;
  line_number: number;
  product_id: string;
  quantity: number;
  currency: string;
}

const toInvoiceLine = (line: InvoiceLineJson): InvoiceLine => {
  return {
    id: line.id,
    product: toProduct(line.product),
    quantity: line.quantity,
    price: createDecimalNumber(line.price),
    tax: createDecimalNumber(line.tax),
    totalPrice: createDecimalNumber(line.total_price),
    currency: currencyFromString(line.currency),
  };
};

const toInvoiceLineArray = (invoiceLines: InvoiceLineJson[]): InvoiceLine[] => {
  return Array.isArray(invoiceLines) ? invoiceLines.map((line: InvoiceLineJson) => toInvoiceLine(line)) : [];
};

const fromInvoiceLine = (line: InvoiceLine): InvoiceLineJsonOut => {
  return {
    id: getRequired<string>('id', stripEmpty(line.id)),
    line_number: 0, // TODO: implement line number
    product_id: line.product.id,
    quantity: line.quantity,
    currency: line.currency.value,
  };
};

const fromInvoiceLineArray = (invoiceLines: InvoiceLine[]): InvoiceLineJsonOut[] => {
  return Array.isArray(invoiceLines) ? invoiceLines.map((line: InvoiceLine) => fromInvoiceLine(line)) : [];
};

export default InvoiceLineJson;
export type { InvoiceLineJsonOut };
export { toInvoiceLine, toInvoiceLineArray, fromInvoiceLine, fromInvoiceLineArray };
