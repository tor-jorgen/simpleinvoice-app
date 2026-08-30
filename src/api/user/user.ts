import User from '../../model/User.ts';
import { ApiResult, deleteItem, getItems, upsertItem } from '../api.ts';
import { fromUser, toUser } from './UserJson.ts';

const getUsers = async (activeOnly = false, ids: string[] = []): Promise<ApiResult<User>> => {
  return getItems('users', 'users', 'data', toUser, activeOnly, ids);
};

/**
 * Create/update a user
 *
 * @param user the new/updated user
 * @param id the ID of the user if this is an update
 * @param message a message describing the upsert (optional)
 */
const upsertUser = async (user: User, id: string | null, message: string | null = null): Promise<ApiResult<User>> => {
  return upsertItem('users', 'users', user, fromUser, toUser, id, message);
};

/**
 * Delete a user
 *
 * @param id the ID of the user to delete
 * @param message a message describing the deletion (optional)
 */
const deleteUser = async (id: string, message: string | null = null): Promise<ApiResult<User>> => {
  return deleteItem('users', 'users', id, message);
};

export { getUsers, upsertUser, deleteUser };
