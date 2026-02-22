import Identifiable from './Identifiable.ts';

export default interface Person extends Identifiable {
  id: string;
  firstName: string;
  lastName: string;
  emailAddress: string | null;
  phoneNumber: string | null;
}
