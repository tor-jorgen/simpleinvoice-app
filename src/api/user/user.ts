import User from '../../model/User.ts';
import { ApiResult, deleteItem, getItems, upsertItem } from '../api.ts';
import { fromUser, toUser } from './UserJson.ts';

const getUsers = async (activeOnly = false, ids: string[] = []): Promise<ApiResult<User>> => {
  return getItems('users', 'users', 'data', toUser, activeOnly, ids);
};

const upsertUser = async (user: User, id: string | null): Promise<ApiResult<User>> => {
  return upsertItem('users', 'users', user, fromUser, toUser, id);
};

const deleteUser = async (id: string): Promise<ApiResult<User>> => {
  return deleteItem('users', 'users', id);
};

export { getUsers, upsertUser, deleteUser };
