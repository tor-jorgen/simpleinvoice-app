import {API_BASE_URL} from "../components/Const";

const getHouseholds = async (activeOnly) => {
    const queryParams = activeOnly ? '?active_only=true' : '';
    const response = await fetch(`${API_BASE_URL}/households${queryParams}`);
    if (!response.ok) {
        console.error('Failed to fetch households: ', response);
        throw new Error('Failed to fetch households');
    }
    const json = await response.json();
    let householdResponse = [];
    if (json && Array.isArray(json.households)) {
        householdResponse = json.households.map(household => ({
            id: household.id,
            name: household.name,
            address: household.address,
            zipCode: household.zip_code,
            city: household.city,
            country: household.country,
            inactive: household.inactive,
            persons: (household.persons || []).map(person => ({
                id: person.id,
                firstName: person.first_name,
                lastName: person.last_name,
                email: person.email_address,
                phone: person.phone_number,
            })),
            tags: (household.tags || []).map(tag => ({
                id: tag.id,
                name: tag.name,
            })),
        }));
    } else {
        console.error('Failed to fetch households! Wrong format: ', json)
        throw new Error('Failed to fetch households! Wrong format')
    }
    return householdResponse;
}

export default getHouseholds;
