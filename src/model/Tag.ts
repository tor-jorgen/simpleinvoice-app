import Identifiable from './Identifiable.ts';

interface Tag extends Identifiable {
  id: string;
  name: string;
  inactive: boolean;
}

/**
 * Copy the properties than can be edited
 * @param tag the object to copy
 */
const editCopyTag = (tag: Tag): Tag => {
  return { ...tag };
};

export default Tag;
export { editCopyTag };
