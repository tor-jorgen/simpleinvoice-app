const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const CSRF_TOKEN = import.meta.env.VITE_CSRF_TOKEN || 'a02d94a4-0408-4153-af18-8d26d0966dfe';

const getResultTemplate = () => {
    return {
        ok: true,
        status: 0,
        statusText: '',
        item: {},
        list: [],
        errorCodes: [],
        errorText: '',
    }
};

/**
 * Get a list of items.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param listPropertyName name of property in the result that contains the list of items
 * @param fromJson function to convert from JSON to format expected by recipient
 * @param activeOnly `true` if only active items should be fetched. Default `false` fetches all
 * @param ids if given, only these IDs will be fetched
 * @param isArray set to `true` if an array is expected, else set to `false`
 * @returns {Promise<{ok: boolean, status: number, statusText: string, item: {}, errorText: string}>}
 */
const getItems = async (apiName, urlPath, listPropertyName, fromJson, activeOnly = false, ids = [], isArray = true) => {
    let queryParams = [];
    if (activeOnly) {
        queryParams.push('active_only=true');
    }
    if (ids?.length > 0) {
        queryParams.push(`ids=${ids.join(',')}`);
    }
    let url = `${API_BASE_URL}/${urlPath}`;
    if (queryParams.length > 0) {
        url = `${url}?${queryParams.join('&')}`;
    }
    const result = getResultTemplate();
    try {
        const response = await fetch(url);
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (isArray && json && Array.isArray(json[listPropertyName])) {
                result.list = json[listPropertyName].map(item => fromJson(item));
            } else if (!isArray) {
                result.item = fromJson(json);
            } else {
                console.error('Failed to fetch', apiName, '! Invalid format:', json);
                result.ok = false;
                result.errorText = 'Invalid format';
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch', apiName, '!: ', errorText);
        }
    } catch (e) {
        console.error('Failed to fetch', apiName, '!:', e);
        result.ok = false;
        result.errorText = `Failed to fetch ${apiName}`;
    }
    return result;
}

/**
 * Create or update an item.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param item the item to create or update
 * @param toJson function to convert the item to JSON format expected by endpoint
 * @param fromJson function to convert from JSON to format expected by recipient
 * @param id set the ID is this is an update, otherwise set it to `null`
 * @returns {Promise<{ok: boolean, status: number, statusText: string, item: {}, list: *[], errorText: string}>}
 */
const upsertItem = async (apiName, urlPath, item, toJson, fromJson, id) => {
    const pathParam = id ? `/${item.id}` : '';
    const result = getResultTemplate();
    const method = id ? 'PUT' : 'POST';
    try {
        const response = await fetch(`${API_BASE_URL}/${urlPath}${pathParam}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': CSRF_TOKEN,
            },
            body: toJson(item),
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json) {
                result.item = fromJson(json);
            } else {
                console.error('Failed to ', method, ' into ', apiName, '!: ', response);
                result.ok = false;
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to ', method, ' into ', apiName, '!: ', errorText);
        }
    } catch (e) {
        console.error('Failed to ', method, ' into ', apiName, '!: ', e);
        result.ok = false;
        result.errorText = `Failed to ${method} into ${apiName}!`;
    }
    return result;
}

/**
 * Delete an item.
 *
 * @param apiName name of endpoint
 * @param urlPath path to endpoint
 * @param id the ID of the item to delete
 * @returns {Promise<{ok: boolean, status: number, statusText: string, item: {}, list: *[], errorText: string}>}
 */
const deleteItem = async (apiName, urlPath, id) => {
    const result = getResultTemplate();
    try {
        const response = await fetch(`${API_BASE_URL}/${urlPath}/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': CSRF_TOKEN,
            }
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (!response.ok) {
            const errorText = await response.text();
            result.ok = false;
            result.errorCodes = JSON.parse(errorText)?.errors?.map(error => error.code);
            result.errorText = errorText;
            console.error('Failed to delete', id, 'from', apiName, '!: ', errorText);
        }
    } catch (err) {
        result.ok = false;
        result.errorText = `Failed to delete ${id} from ${apiName}!`;
        console.error('Failed to delete', id, 'from', apiName, '!: ', err);
    }
    return result;
};

const stripEmpty = (str) => (str && str.trim() !== '' ? str : null);

export default API_BASE_URL;
export {CSRF_TOKEN, getItems, upsertItem, deleteItem, getResultTemplate, stripEmpty};
