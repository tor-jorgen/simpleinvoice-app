import Person from '../../model/Person.ts';
import { getRequired, stripEmpty } from '../../utils/propertyUtil.ts';

interface PersonOptionalIdJson {
  id: string | null;
  first_name: string;
  last_name: string;
  email_address: string | null;
  phone_number: string | null;
}

interface PersonJson {
  id: string;
  first_name: string;
  last_name: string;
  email_address: string | null;
  phone_number: string | null;
}

const toPerson = (person: PersonJson): Person => {
  return {
    id: person.id,
    firstName: getRequired<string>('first_name', stripEmpty(person.first_name)),
    lastName: getRequired<string>('last_name', stripEmpty(person.last_name)),
    emailAddress: stripEmpty(person.email_address),
    phoneNumber: stripEmpty(person.phone_number),
  };
};

const toPersonArray = (persons: PersonJson[]): Person[] => {
  return Array.isArray(persons) ? persons.map((person) => toPerson(person)) : [];
};

const fromPerson = (person: Person): PersonOptionalIdJson => {
  return {
    id: stripEmpty(person.id),
    first_name: getRequired<string>('firstName', stripEmpty(person.firstName)),
    last_name: getRequired<string>('lastName', stripEmpty(person.lastName)),
    email_address: stripEmpty(person.emailAddress),
    phone_number: stripEmpty(person.phoneNumber),
  };
};

const fromPersonArray = (persons: Person[]): PersonOptionalIdJson[] => {
  return Array.isArray(persons) ? persons.map((person) => fromPerson(person)) : [];
};

export default PersonJson;
export type { PersonOptionalIdJson };
export { toPerson, toPersonArray, fromPerson, fromPersonArray };
