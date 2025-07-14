import {useEffect, useState} from "react";
import {deleteItem, getItems, upsertItems} from "./api";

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

const getHouseholds = async (activeOnly = false, ids = []) => {
    return getItems('households', 'households', 'households', fromJson, activeOnly, ids);
}

const upsertHousehold = async (household, id) => {
    return upsertItems('households', 'households', household, toJson, fromJson, id);
}

const deleteHousehold = async (id) => {
    return deleteItem('households', 'households', id);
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
