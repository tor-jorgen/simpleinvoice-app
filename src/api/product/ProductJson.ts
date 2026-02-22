import { currencyFromString } from '../../model/Currency.ts';
import Product from '../../model/Product.ts';
import TagJson, { fromTagArray, toTagArray } from '../tag/TagJson.ts';
import { createDecimalNumber } from '../../model/DecimalNumber.ts';
import { stripEmpty } from '../api.ts';
import { getRequired } from '../../utils/propertyUtil.ts';

interface ProductJson {
  id: string;
  code: string;
  name: string;
  quantity: number;
  price: string;
  currency: string;
  tax_percentage: string;
  total_price: string;
  inactive: boolean;
  tags: TagJson[];
}

interface ProductJsonNoId {
  code: string;
  name: string;
  quantity: number;
  price: string;
  currency: string;
  tax_percentage: string;
  inactive: boolean;
  tags: TagJson[];
}

const toProduct = (json: ProductJson): Product => {
  return {
    id: json.id,
    code: getRequired<string>('code', stripEmpty(json.code)),
    name: getRequired<string>('name', stripEmpty(json.name)),
    quantity: json.quantity,
    price: createDecimalNumber(json.price),
    currency: currencyFromString(json.currency),
    taxPercentage: createDecimalNumber(json.tax_percentage),
    totalPrice: createDecimalNumber(json.total_price),
    inactive: json.inactive,
    tags: toTagArray(json.tags),
  };
};

const fromProduct = (product: Product): ProductJsonNoId => {
  return {
    code: getRequired<string>('code', stripEmpty(product.code)),
    name: getRequired<string>('name', stripEmpty(product.name)),
    quantity: product.quantity,
    price: getRequired<string>('price', stripEmpty(product.price.value?.toString())),
    currency: product.currency.value,
    tax_percentage: getRequired<string>('taxPercentage', stripEmpty(product.taxPercentage.value?.toString())),
    inactive: product.inactive,
    tags: fromTagArray(product.tags),
  };
};

export default ProductJson;
export { toProduct, fromProduct };
