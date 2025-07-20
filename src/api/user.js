import {deleteItem, getItems, upsertItem} from "./api";

const fromJson = (json) => {
    return {
        id: json.id,
        principalId: json.principal_id,
        loginProvider: json.login_provider,
        firstName: json.first_name,
        lastName: json.last_name,
        emailAddress: json.email_address,
        scopes: json.scopes,
        inactive: json.inactive,
    };
}

const toJson = (user) => {
    return JSON.stringify({
        principal_id: user.principalId,
        login_provider: user.loginProvider,
        first_name: user.firstName,
        last_name: user.lastName,
        email_address: user.emailAddress,
        scopes: user.scopes,
        inactive: user.inactive,
    });
}

const getUsers = async (activeOnly = false, ids = []) => {
    return getItems('users', 'users', 'users', fromJson, activeOnly, ids);
}

const upsertUser = async (user, id) => {
    return upsertItem('users', 'users', user, toJson, fromJson, id)
}

const deleteUser = async (id) => {
    return deleteItem('users', 'users', id);
};

export {getUsers, upsertUser, deleteUser};
