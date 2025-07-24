import {useEffect, useState} from "react";
import API_BASE_URL, {deleteItem, getItems, getResultTemplate, stripEmpty, upsertItem} from "./api";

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

const getHouseholds = async (activeOnly = false, ids = []) => {
    return getItems('households', 'households', 'households', fromJson, activeOnly, ids);
}

const upsertHousehold = async (household, id) => {
    return upsertItem('households', 'households', household, toJson, fromJson, id);
}

const deleteHousehold = async (id) => {
    return deleteItem('households', 'households', id);
};

const importHouseholds = async (households, linesToSkip, selectedTags) => {
    const result = getResultTemplate();
    try {
        const response = await fetch(`${API_BASE_URL}/households/import`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
            },
            body: JSON.stringify({lines_to_skip: linesToSkip, tags: selectedTags, households: households}),
        });
        if (!response.ok) {
            const errorText = await response.text();
            result.ok = false;
            result.errorCodes = JSON.parse(errorText)?.errors?.map(error => error.code);
            result.errorText = errorText;
            console.error('Failed to import households:', errorText);
        } else {
            const households = await response.json();
            result.list = households.household_ids
        }
    } catch (e) {
        console.error('Failed to import households:', e);
        result.ok = false;
        result.errorText = 'Failed to import households';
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
export {getHouseholds, upsertHousehold, deleteHousehold, importHouseholds};
