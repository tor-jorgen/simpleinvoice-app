import { useCallback } from 'react';
import API_BASE_URL, {
  ApiResult,
  deleteItem,
  getItems,
  getResultTemplate,
  upsertItem,
  useData,
  UseDataResult,
} from '../api.ts';
import Household from '../../model/Household.ts';
import Tag from '../../model/Tag.ts';
import { fromHousehold, toHousehold } from './HouseholdJson.ts';

/**
 * Get households
 *
 * @param activeOnly only get active households
 * @param ids the IDs of the households til get. Note that `ids` has a default value of `null`, not `[]`, as `ids` is
 * used in a dependency array, and `[]` will change on every render and will cause endless calls to the API
 */
const getHouseholds = async (activeOnly = false, ids: string[] | null = null): Promise<ApiResult<Household>> => {
  return getItems('households', 'households', 'data', toHousehold, activeOnly, ids);
};

/**
 * Create/update a household
 *
 * @param household the new/updated household
 * @param id the ID of the household if this is an update
 * @param message a message describing the upsert (optional)
 */
const upsertHousehold = async (
  household: Household,
  id: string | null,
  message: string | null = null,
): Promise<ApiResult<Household>> => {
  return upsertItem('households', 'households', household, fromHousehold, toHousehold, id, message);
};

/**
 * Delete a household
 *
 * @param id the ID of the household to delete
 * @param message a message describing the deletion (optional)
 */
const deleteHousehold = async (id: string, message: string | null = null): Promise<ApiResult<Household>> => {
  return deleteItem('households', 'households', id, message);
};

const importHouseholds = async (
  households: string,
  linesToSkip: number,
  selectedTags: Tag[],
  message: string | null = null,
): Promise<ApiResult<string>> => {
  const result: ApiResult<string> = getResultTemplate();
  try {
    const response = await fetch(`${API_BASE_URL}/households/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ lines_to_skip: linesToSkip, tags: selectedTags, households: households, message }),
    });
    if (response.ok) {
      const households = await response.json();
      result.list = households.household_ids.map((id: string) => id);
    } else {
      const errorText = await response.text();
      result.ok = false;
      result.errorCodes = JSON.parse(errorText)?.errors?.map((error: { code: string }) => error.code);
      result.errorText = errorText;
      console.error('Failed to import households:', errorText);
    }
  } catch (e) {
    console.error('Failed to import households:', e);
    result.ok = false;
    result.errorText = 'Failed to import households';
  }
  return result;
};

const useHouseholds = (activeOnly: boolean, ids: string[] | null = null): UseDataResult<Household> => {
  const getWrapper = useCallback(
    (activeOnly: boolean, _openOnly: boolean, ids: string[] | null) => getHouseholds(activeOnly, ids),
    [],
  );

  return useData(activeOnly, getWrapper, false, ids);
};

export default useHouseholds;
export { getHouseholds, upsertHousehold, deleteHousehold, importHouseholds };
