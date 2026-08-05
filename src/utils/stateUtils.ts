import { Dispatch, SetStateAction } from 'react';

/**
 * Replace the state object
 *
 * @param stateFn the function to set the state
 * @param value the object to set
 */
const handleReplace = <T>(stateFn: Dispatch<SetStateAction<T>>, value: T) => {
  stateFn((_prev) => ({
    ...value,
  }));
};

/**
 * Update a property in a state object
 *
 * @param stateFn the function to set the state
 * @param name the name of the property to set
 * @param value the value to set
 */
const handleUpdate = <T, K extends keyof T>(stateFn: Dispatch<SetStateAction<T>>, name: K, value: T[K]) => {
  stateFn((prev) => ({
    ...prev,
    [name]: value,
  }));
};

/**
 * Add an item to an array in a state object
 *
 * @param stateFn the function to set the state
 * @param arrayName the name of the array to add to
 * @param item the item to add to the array
 */
const handleAddToArray = <T, K extends keyof T>(
  stateFn: Dispatch<SetStateAction<T>>,
  arrayName: K,
  // We infer 'U' here as the type of the elements inside the array
  item: T[K] extends (infer U extends object)[] ? U : never,
) => {
  stateFn((prev) => {
    // We get a reference to the specific array and cast it safely
    const currentArray = prev[arrayName] as unknown as (typeof item)[];

    return {
      ...prev,
      [arrayName]: [...currentArray, { ...item }],
    };
  });
};

/**
 * Update an object in an array in a state object
 *
 * @param stateFn the function to set the state
 * @param arrayName the name of the array to update
 * @param index the index of the object in the array to update
 * @param property the property of an object in the array to update
 * @param value the value to update to
 */
const handleUpdateArray = <
  T extends object,
  K extends keyof T,
  // We constrain the inferred U to be an object
  Item extends (T[K] extends (infer U)[] ? (U extends object ? U : never) : never),
  P extends keyof Item,
>(
  stateFn: Dispatch<SetStateAction<T>>,
  arrayName: K,
  index: number,
  property: P,
  value: Item[P],
) => {
  stateFn((prev) => {
    const target = prev[arrayName];
    if (!Array.isArray(target)) return prev;

    const newArray = target.map((item: Item, i: number) => {
      if (i !== index) return item;

      // We explicitly cast 'item' to a spreadable object to satisfy TS2698
      // and use Item[P] for value to stay type-safe.
      return {
        ...(item as Record<string, unknown>),
        [property as string]: value,
      } as Item;
    });

    return {
      ...prev,
      [arrayName]: newArray,
    };
  });
};

/**
 * Add or update an object in a state array, based on the object id
 *
 * @param stateFn the function to set the state
 * @param object the object to add/update with. It must have an `id` property
 */
const upsertArray = <T extends { id: string | number }>(stateFn: Dispatch<SetStateAction<T[]>>, object: T) => {
  stateFn((prev) => {
    const idx = prev.findIndex((p) => p.id === object.id);

    if (idx === -1) {
      // Add new
      return [...prev, object];
    } else {
      // Replace existing: map is the cleanest way to do this in React
      return prev.map((item, i) => (i === idx ? object : item));
    }
  });
};

/**
 * Replace the array in a state object
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to replace
 * @param values the values to replace with
 */
/**
 * Replaces an entire array within a state object.
 */
const handleReplaceArray = <T, K extends keyof T>(stateFn: Dispatch<SetStateAction<T>>, arrayName: K, values: T[K]) => {
  stateFn((prev) => ({
    ...prev,
    [arrayName]: values,
  }));
};

/**
 * Replace an item in an array in a state object based on the index
 *
 * @param stateFn the function to set the state
 * @param arrayName the name of the array to update
 * @param index the index of the object in the array to update
 * @param item the object to replace with
 */
const handleReplaceArrayItem = <
  T extends object,
  K extends keyof T,
  Item extends (T[K] extends (infer U)[] ? U : never),
>(
  stateFn: Dispatch<SetStateAction<T>>,
  arrayName: K,
  index: number,
  item: Item,
) => {
  stateFn((prev) => {
    const target = prev[arrayName];

    // Ensure we are actually dealing with an array
    if (!Array.isArray(target)) return prev;

    return {
      ...prev,
      [arrayName]: target.map((p, i) => (i === index ? item : p)),
    };
  });
};

/**
 * Remove an item from an array in a state object based on index
 *
 * @param stateFn the function to set the state
 * @param arrayName the name of the array to remove from
 * @param index the index of the object in the array to remove
 */
const handleRemoveFromArray = <T extends object, K extends keyof T>(
  stateFn: Dispatch<SetStateAction<T>>,
  arrayName: K,
  index: number,
) => {
  stateFn((prev) => {
    const target = prev[arrayName];

    // Ensure we are actually dealing with an array before filtering
    if (!Array.isArray(target)) return prev;

    return {
      ...prev,
      [arrayName]: target.filter((_, i) => i !== index),
    };
  });
};

/**
 * Add an item to an array, where the state object itself is an array
 *
 * @param stateFn the function to set the state
 * @param item the object, or value, or array to add to the array
 */
const handleAddToStateArray = <T>(stateFn: Dispatch<SetStateAction<T[]>>, item: T | T[]) => {
  stateFn((prev) => {
    // Item is an array - Spread it into the existing state
    if (Array.isArray(item)) {
      return [...prev, ...item];
    }

    // Item is a non-null object - Shallow copy and add
    if (item && typeof item === 'object') {
      return [...prev, { ...item }];
    }

    // Item is a primitive (string, number, etc.)
    return [...prev, item];
  });
};

export {
  handleReplace,
  handleUpdate,
  handleAddToArray,
  upsertArray,
  handleReplaceArray,
  handleReplaceArrayItem,
  handleRemoveFromArray,
  handleUpdateArray,
  handleAddToStateArray,
};
