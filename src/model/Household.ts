import Person from './Person.ts';
import Tag from './Tag.ts';
import Identifiable from './Identifiable.ts';

interface Household extends Identifiable {
  id: string;
  name: string | null;
  address: string;
  address2: string | null;
  zipCode: string;
  city: string;
  country: string | null;
  inactive: boolean;
  persons: Person[];
  tags: Tag[];
}

/**
 * Copy the properties than can be edited
 * @param household the object to copy
 */
const editCopyHousehold = (household: Household): Household => {
  return {
    ...household,
    persons: household.persons.map((person) => {
      return { ...person };
    }),
  };
};

export default Household;
export { editCopyHousehold };
