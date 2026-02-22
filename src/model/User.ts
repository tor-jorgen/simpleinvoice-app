import Identifiable from './Identifiable.ts';
import LoginProvider from './LoginProvider.ts';

export default interface User extends Identifiable {
  id: string;
  principalId: string;
  loginProvider: LoginProvider;
  firstName: string;
  lastName: string;
  emailAddress: string;
  scopes: string[];
  inactive: boolean;
}
