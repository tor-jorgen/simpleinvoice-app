import Tag from '../../model/Tag.ts';
import { stripEmpty } from '../api.ts';
import { getRequired } from '../../utils/propertyUtil.ts';

interface TagJson {
  id: string;
  name: string;
  inactive: boolean;
}

interface TagJsonNoId {
  name: string;
  inactive: boolean;
}

const toTag = (json: TagJson): Tag => {
  return {
    id: json.id,
    name: getRequired('name', stripEmpty(json.name)),
    inactive: json.inactive,
  };
};

const toTagArray = (tags: TagJson[]): Tag[] => {
  return Array.isArray(tags) ? tags.map((tag) => toTag(tag)) : [];
};

const fromTag = (tag: Tag): TagJson => {
  return {
    id: tag.id,
    name: getRequired('name', stripEmpty(tag.name)),
    inactive: tag.inactive,
  };
};

const fromTagNoId = (tag: Tag): TagJsonNoId => {
  return {
    name: getRequired('name', stripEmpty(tag.name)),
    inactive: tag.inactive,
  };
};

const fromTagArray = (tags: Tag[]): TagJson[] => {
  return Array.isArray(tags) ? tags.map((tag) => fromTag(tag)) : [];
};

export default TagJson;
export { toTag, toTagArray, fromTagNoId, fromTagArray };
