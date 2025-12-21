import User from '../../model/User.ts';
import { loginProviderFromString } from '../../model/LoginProvider.ts';
import { stripEmpty } from '../api.ts';
import { getRequired } from '../../utils/propertyUtil.ts';

interface UserJson {
  id?: string;
  principal_id: string;
  login_provider: string;
  first_name: string;
  last_name: string;
  email_address: string;
  scopes: string[];
  inactive: boolean;
}

const toUser = (json: UserJson): User => {
  return {
    id: getRequired('id', stripEmpty(json.id)),
    principalId: json.principal_id,
    loginProvider: loginProviderFromString(json.login_provider),
    firstName: getRequired('first_name', stripEmpty(json.first_name)),
    lastName: getRequired('last_name', stripEmpty(json.last_name)),
    emailAddress: getRequired('email_address', stripEmpty(json.email_address)),
    scopes: json.scopes,
    inactive: json.inactive,
  };
};

const fromUser = (user: User): UserJson => {
  return {
    principal_id: user.principalId,
    login_provider: user.loginProvider.value,
    first_name: getRequired('firstName', stripEmpty(user.firstName)),
    last_name: getRequired('lastName', stripEmpty(user.lastName)),
    email_address: getRequired('emailAddress', stripEmpty(user.emailAddress)),
    scopes: user.scopes,
    inactive: user.inactive,
  };
};

export { toUser, fromUser };
