import { useCallback } from 'react';
import { ApiResult, deleteItem, getItems, upsertItem, useData, UseDataResult } from '../api.ts';
import Product from '../../model/Product.ts';
import { fromProduct, toProduct } from './ProductJson.ts';

const getProducts = async (activeOnly: boolean): Promise<ApiResult<Product>> => {
  return getItems('products', 'products', 'data', toProduct, activeOnly);
};

const upsertProducts = async (product: Product, id: string | null): Promise<ApiResult<Product>> => {
  return upsertItem('products', 'products', product, fromProduct, toProduct, id);
};

const deleteProduct = async (id: string): Promise<ApiResult<Product>> => {
  return deleteItem('products', 'products', id);
};

/**
 * Get products
 *
 * @param activeOnly only get active products
 * @param ids the IDs of the products til get. Note that `ids` has a default value of `null`, not `[]`, as `ids` is
 * used in a dependency array, and `[]` will change on every render and will cause endless calls to the API
 */
const useProducts = (activeOnly: boolean, ids: string[] | null = null): UseDataResult<Product> => {
  const getWrapper = useCallback((activeOnly: boolean) => getProducts(activeOnly), []);
  return useData(activeOnly, getWrapper, false, ids);
};

export default useProducts;
export { getProducts, upsertProducts, deleteProduct };
