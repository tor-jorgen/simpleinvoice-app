import {API_BASE_URL} from "../components/Const";
import {useEffect, useState} from "react";

const fromJson = (json) => {
    return {
        id: json.id,
        name: json.name || '',
        address: json.address,
        address2: json.address2 || '',
        zipCode: json.zip_code,
        city: json.city,
        country: json.country || '',
        inactive: json.inactive,
        persons: (json.persons || []).map(person => ({
            id: person.id,
            firstName: person.first_name,
            lastName: person.last_name,
            email: person.email_address || '',
            phone: person.phone_number || '',
        })),
        tags: (json.tags || []).map(tag => ({
            id: tag.id,
            name: tag.name,
        })),
    };
}

const toJson = (household) => {
    return JSON.stringify({
        name: stripEmpty(household.name),
        address: household.address,
        address2: stripEmpty(household.address2),
        zip_code: household.zipCode,
        city: household.city,
        country: stripEmpty(household.country),
        inactive: household.inactive,
        persons: household.persons.map(person => ({
            id: person.id,
            first_name: person.firstName,
            last_name: person.lastName,
            email_address: stripEmpty(person.email),
            phone_number: stripEmpty(person.phone),
        })),
        tags: household.tags.map(tag => ({
            id: tag.id,
            name: tag.name,
            inactive: tag.inactive,
        })),
    });
}

const stripEmpty = (str) => (str && str.trim() !== '' ? str : null);

const getResult = () => {
    return {
        ok: true,
        status: 0,
        statusText: '',
        item: {},
        errorText: '',
    }
};

const getHouseholds = async (activeOnly = false, ids = []) => {
    let queryParams = [];
    if (activeOnly) {
        queryParams.push('active_only=true')
    }
    if (ids?.length > 0) {
        queryParams.push(`ids=${ids.join(',')}`);
    }
    let url = `${API_BASE_URL}/households`
    if (queryParams) {
        url = `${url}?${queryParams.join('&')}`
    }
    const result = getResult();
    try {
        const response = await fetch(url);
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json && Array.isArray(json.households)) {
                result.list = json.households.map(household => fromJson(household));
            } else {
                console.error('Failed to fetch households! Invalid format: ', json)
                result.ok = false;
                result.errorText = 'Invalid format';
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to fetch households!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to fetch households!: ', e)
        result.ok = false;
        result.errorText = 'Failed to fetch households';
    }
    return result;
}

const upsertHousehold = async (household, id) => {
    const pathParam = id ? `/${household.id}` : '';
    const result = getResult();
    const method = id ? 'PUT' : 'POST';
    try {
        const response = await fetch(`${API_BASE_URL}/households${pathParam}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: toJson(household),
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (response.ok) {
            const json = await response.json();
            if (json) {
                result.item = fromJson(json);
            } else {
                console.error('Failed to ', method, ' household!: ', response)
                result.ok = false;
            }
        } else {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to ', method, ' household!: ', errorText)
        }
    } catch (e) {
        console.error('Failed to ', method, ' household!: ', e)
        result.ok = false;
        result.errorText = `Failed to ${method} household`;
    }
    return result;
}

const deleteHousehold = async (id) => {
    const result = getResult();
    try {
        const response = await fetch(`${API_BASE_URL}/households/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin,
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            }
        });
        result.status = response.status;
        result.statusText = response.statusText;
        if (!response.ok) {
            const errorText = await response.text();
            result.ok = false;
            result.errorText = errorText;
            console.error('Failed to delete', ' households!: ', errorText)
        }
    } catch (err) {
        result.ok = false;
        result.errorText = 'Failed to delete household';
        console.error('Failed to delete household')
    }
    return result;
};

const useHouseholds = (activeOnly) => {
    const [state, setState] = useState(null);
    useEffect(() => {
        getHouseholds(activeOnly).then(result => {
            setState(result);
        });
    }, [activeOnly]);
    return state;
}

export default useHouseholds;
export {getHouseholds, upsertHousehold, deleteHousehold};
