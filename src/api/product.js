import {API_BASE_URL} from "../components/Const";

const getProducts = async (activeOnly) => {
    const queryParams = activeOnly ? '?active_only=true' : '';
    const response = await fetch(`${API_BASE_URL}/products${queryParams}`);
    if (!response.ok) {
        console.error('Failed to fetch products: ', response);
        throw new Error('Failed to fetch products');
    }
    const json = await response.json();
    let productResponse = [];
    if (json && Array.isArray(json.products)) {
        productResponse = json.products.map(product => ({
            id: product.id,
            code: product.code,
            name: product.name,
            quantity: product.quantity,
            price: product.price,
            currency: product.currency,
            inactive: product.inactive,
            tags: (product.tags || []).map(tag => ({
                id: tag.id,
                name: tag.name,
            })),
        }));
    } else {
        console.error('Failed to fetch products! Wrong format: ', json)
        throw new Error('Failed to fetch products! Wrong format')
    }
    return productResponse;
}

export default getProducts;
