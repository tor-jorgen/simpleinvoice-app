import {API_BASE_URL} from "../components/Const";
import {useEffect, useState} from "react";

const fromJson = (json) => {
    return {
        id: json.id,
        name: json.name,
        address: json.address,
        address2: json.address2,
        zipCode: json.zip_code,
        city: json.city,
        country: json.country,
        inactive: json.inactive,
        persons: (json.persons || []).map(person => ({
            id: person.id,
            firstName: person.first_name,
            lastName: person.last_name,
            email: person.email_address,
            phone: person.phone_number,
        })),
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

const getHouseholds = async (activeOnly) => {
    const queryParams = activeOnly ? '?active_only=true' : '';
    try {
        const response = await fetch(`${API_BASE_URL}/households${queryParams}`);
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

// Will this run in parallel if we use one more hook similar to this, e.g. useProducts and useHouseholds?
const useHouseholds = (activeOnly) => {
    const [state, setState] = useState(null);
    useEffect(() => {
        console.log('useHouseholds start');
        getHouseholds(activeOnly).then(result => {
            setState(result);
            console.log('useHouseholds end');
        });
    }, [activeOnly]);
    return state;
}

export default useHouseholds;
export {getHouseholds};
