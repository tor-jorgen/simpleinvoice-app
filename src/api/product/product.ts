import { useCallback } from 'react';
import { ApiResult, deleteItem, getItems, upsertItem, useData, UseDataResult } from '../api.ts';
import Product from '../../model/Product.ts';
import { fromProduct, toProduct } from './ProductJson.ts';

const getProducts = async (activeOnly: boolean): Promise<ApiResult<Product>> => {
  return getItems('products', 'products', 'data', toProduct, activeOnly);
};

/**
 * Create/update a product
 *
 * @param product the new/updated product
 * @param id ID of the product if this is an update
 * @param message
 */
const upsertProducts = async (
  product: Product,
  id: string | null,
  message: string | null = null,
): Promise<ApiResult<Product>> => {
  return upsertItem('products', 'products', product, fromProduct, toProduct, id, message);
};

/**
 * Delete a product
 *
 * @param id ID of the product to delete
 * @param message a message describing the deletion (optional)
 */
const deleteProduct = async (id: string, message: string | null = null): Promise<ApiResult<Product>> => {
  return deleteItem('products', 'products', id, message);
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
