import Currency from './Currency.ts';
import Identifiable from './Identifiable.ts';
import Product from './Product.ts';
import DecimalNumber from './DecimalNumber.ts';

export default interface InvoiceLine extends Identifiable {
  id: string;
  product: Product;
  quantity: number;
  price: DecimalNumber;
  tax: DecimalNumber;
  totalPrice: DecimalNumber;
  currency: Currency;
}
