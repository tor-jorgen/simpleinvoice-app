import { useCallback } from 'react';
import { ApiResult, deleteItem, getItems, upsertItem, useData, UseDataResult } from '../api.ts';
import Tag from '../../model/Tag.ts';
import { fromTagNoId, toTag } from './TagJson.ts';

const getTags = async (activeOnly = false, ids: string[] = []): Promise<ApiResult<Tag>> => {
  return getItems('tags', 'tags', 'data', toTag, activeOnly, ids);
};

const upsertTag = async (tag: Tag, id: string | null): Promise<ApiResult<Tag>> => {
  return upsertItem('tags', 'tags', tag, fromTagNoId, toTag, id);
};

const deleteTag = async (id: string): Promise<ApiResult<Tag>> => {
  return deleteItem('tags', 'tags', id);
};

/**
 * Get tags
 *
 * @param activeOnly only get active tags
 * @param ids the IDs of the tags til get. Note that `ids` has a default value of `null`, not `[]`, as `ids` is
 * used in a dependency array, and `[]` will change on every render and will cause endless calls to the API
 */
const useTags = (activeOnly: boolean, ids: string[] | null = null): UseDataResult<Tag> => {
  const getWrapper = useCallback((activeOnly: boolean) => getTags(activeOnly), []);
  return useData(activeOnly, false, ids, getWrapper);
};

export default useTags;
export { getTags, upsertTag, deleteTag };
