import Currency from './Currency.ts';
import Identifiable from './Identifiable.ts';
import Tag from '../model/Tag.ts';
import DecimalNumber from './DecimalNumber.ts';

interface Product extends Identifiable {
  id: string;
  code: string;
  name: string;
  quantity: number;
  price: DecimalNumber;
  currency: Currency;
  taxPercentage: DecimalNumber;
  totalPrice: DecimalNumber;
  inactive: boolean;
  tags: Tag[];
}

/**
 * Copy the properties than can be edited
 * @param product the object to copy
 */
const editCopyProduct = (product: Product): Product => {
  return {
    ...product,
  };
};

export default Product;
export { editCopyProduct };
