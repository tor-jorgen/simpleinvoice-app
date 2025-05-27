import {API_BASE_URL} from "../components/Const";
import {useEffect, useState} from "react";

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

let result = {
    ok: true,
    status: 0,
    statusText: '',
    list: [],
    errorText: '',
};

const getProducts = async (activeOnly) => {
    const queryParams = activeOnly ? '?active_only=true' : '';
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

// Will this run in parallel if we use one more hook similar to this, e.g. useProducts and useHouseholds?
const useProducts = (activeOnly) => {
    const [state, setState] = useState(null);
    useEffect(() => {
        console.log('useProducts start');
        getProducts(activeOnly).then(result => {
            setState(result);
            console.log('useProducts end');
        });
    }, [activeOnly]);
    return state;
}

export default useProducts;
export {getProducts};
