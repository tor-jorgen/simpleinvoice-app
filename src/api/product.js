import {API_BASE_URL} from "../components/Const";
import {useEffect, useState} from "react";
import {fromLocalizedNumber} from "../utils/localUtils";

const fromJson = (json) => {
    return {
        id: json.id,
        code: json.code,
        name: json.name,
        quantity: json.quantity,
        price: json.price,
        currency: json.currency,
        inactive: json.inactive,
        tags: (json.tags || []).map(tag => ({
            id: tag.id,
            name: tag.name,
        })),
    };
}

const toJson = (product) => {
    return JSON.stringify({
        code: product.code,
        name: product.name,
        quantity: parseInt(product.quantity, 10),
        price: fromLocalizedNumber(product.price),
        currency: stripEmpty(product.currency) || 'NOK', // TODO: Fix,
        inactive: product.inactive,
        tags: product.tags.map(tag => ({
            id: tag.id,
            name: tag.name,
        })),
    });
}

const stripEmpty = (str) => (str && str.trim() !== '' ? str : null);

let getResult = () => {
    return {
        ok: true,
        status: 0,
        statusText: '',
        list: [],
        errorText: ''
    };
}

const getProducts = async (activeOnly) => {
    const queryParams = activeOnly ? '?active_only=true' : '';
    const result = getResult();
    try {
        const response = await fetch(`${API_BASE_URL}/products${queryParams}`);
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json && Array.isArray(json.products)) {
                result.list = json.products.map(product => fromJson(product));
            } else {
                console.error('Failed to fetch products! Invalid format: ', json)
                result.ok = false;
                result.errorText = 'Invalid format';
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch products!: ', errorText)
        }
    } catch (e) {
        result.ok = false;
        result.errorText = 'Failed to fetch products';
        console.error('Failed to fetch products!: ', e)
    }
    return result;
}

const upsertProducts = async (product, id) => {
    const pathParam = id ? `/${product.id}` : '';
    const result = getResult();
    const method = id ? 'PUT' : 'POST';
    try {
        const response = await fetch(`${API_BASE_URL}/products${pathParam}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: toJson(product),
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json) {
                result.item = fromJson(json);
            } else {
                console.error('Failed to ', method, ' products!: ', response)
                result.ok = false;
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to ', method, ' products!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to ', method, ' products!: ', e)
        result.ok = false;
        result.errorText = `Failed to ${method} products`;
    }
    return result;
}

const deleteProduct = async (id) => {
    const result = getResult();
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE',
            headers: {
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (!response.ok) {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to delete product!: ', errorText)
        }
    } catch (e) {
        result.ok = false;
        result.errorText = 'Failed to delete product';
        console.error('Failed to fetch product!: ', e)
    }
    return result;
}

const useProducts = (activeOnly) => {
    const [state, setState] = useState(null);
    useEffect(() => {
        getProducts(activeOnly).then(result => {
            setState(result);
        });
    }, [activeOnly]);
    return state;
}

export default useProducts;
export {getProducts, upsertProducts, deleteProduct};
