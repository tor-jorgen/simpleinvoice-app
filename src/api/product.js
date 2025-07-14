import {API_BASE_URL} from "./const";
import {useEffect, useState} from "react";
import {fromLocalizedNumber} from "../utils/localUtils";
import {getItems, getResultTemplate, upsertItems} from "./api";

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

const getProducts = async (activeOnly) => {
    return getItems('products', 'products', 'products', fromJson, activeOnly);
}

const upsertProducts = async (product, id) => {
    return upsertItems('products', 'products', product, toJson, fromJson, id)
}

const deleteProduct = async (id) => {
    const result = getResultTemplate();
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
