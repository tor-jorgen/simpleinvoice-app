import Household from '../../model/Household.ts';
import TagJson, { fromTagArray, toTagArray } from '../tag/TagJson.ts';
import PersonJson, { fromPersonArray, PersonOptionalIdJson, toPersonArray } from './PersonJson.ts';
import { getRequired, stripEmpty } from '../../utils/propertyUtil.ts';

interface HouseholdJson {
  id: string;
  name: string | null;
  address: string;
  address2: string | null;
  zip_code: string;
  city: string;
  country: string | null;
  inactive: boolean;
  persons: PersonJson[];
  tags: TagJson[];
}

interface HouseholdJsonNoId {
  name: string | null;
  address: string;
  address2: string | null;
  zip_code: string;
  city: string;
  country: string | null;
  inactive: boolean;
  persons: PersonOptionalIdJson[];
  tags: TagJson[];
}

const toHousehold = (json: HouseholdJson): Household => {
  return {
    id: json.id,
    name: stripEmpty(json.name),
    address: getRequired<string>('address', stripEmpty(json.address)),
    address2: stripEmpty(json.address2),
    zipCode: getRequired<string>('zip_code', stripEmpty(json.zip_code)),
    city: getRequired<string>('city', stripEmpty(json.city)),
    country: stripEmpty(json.country),
    inactive: json.inactive,
    persons: toPersonArray(json.persons),
    tags: toTagArray(json.tags),
  };
};

const fromHousehold = (household: Household): HouseholdJsonNoId => {
  return {
    name: stripEmpty(household.name),
    address: getRequired<string>('address', stripEmpty(household.address)),
    address2: stripEmpty(household.address2),
    zip_code: getRequired<string>('zipCode', stripEmpty(household.zipCode)),
    city: getRequired<string>('city', stripEmpty(household.city)),
    country: stripEmpty(household.country),
    inactive: household.inactive,
    persons: fromPersonArray(household.persons),
    tags: fromTagArray(household.tags),
  };
};

export default HouseholdJson;
export { toHousehold, fromHousehold };
