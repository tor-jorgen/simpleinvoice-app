/**
 * Update a property in a state object
 *
 * @param stateFn the function to set the state
 * @param name the name of the property to set
 * @param value the value to set
 */
const handleUpdate = (stateFn, name, value) => {
    stateFn(prev => ({
        ...prev,
        [name]: value
    }));
};

/**
 * Add an item to an array in a state object
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to add to
 * @param item the item to add to the array
 */
const handleAddToArray = (stateFn, array, item) => {
    stateFn(prev => ({
        ...prev,
        [array]: [...prev[array], {...item}]
    }));
};

/**
 * Update an object in an array in a state object
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param index the index of the object in the array to update
 * @param property the property of an object in the array to update
 * @param value the value to update to
 */
const handleUpdateArray = (stateFn, array, index, property, value) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].map((p, i) => i === index ? {...p, [property]: value} : p),
    }));
};

/**
 * Add or update an object in a state array, based on the object id
 *
 * @param stateFn the function to set the state
 * @param object the object to add/update with. It must have an `id` property
 */
const upsertArray = (stateFn, object) => {
    stateFn(prev => {
        const idx = prev.findIndex(p => p.id === object.id);
        if (idx !== -1) {
            // Replace existing
            const existing = [...prev];
            existing[idx] = object;
            return existing;
        } else {
            // Add new
            return [...prev, object];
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
const handleReplaceArray = (stateFn, array, values) => {
    stateFn(prev => ({
        ...prev,
        [array]: values
    }));
};

/**
 * Replace an item in an array in a state object based on the index
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param index the index of the object in the array to update
 * @param item the object to replace with
 */
const handleReplaceArrayItem = (stateFn, array, index, item) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].map((p, i) => i === index ? item : p)
    }));
};

/**
 * Remove an item from an array in a state object based on index
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to remove from
 * @param index the index of the object in the array to remove
 */
const handleRemoveFromArray = (stateFn, array, index) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].filter((_, i) => i !== index)
    }));
};

/**
 * Add an item to an array, where the state object itself is an array
 *
 * @param stateFn the function to set the state
 * @param item the object, or value, or array to add to the array
 */
const handleAddToStateArray = (stateFn, item) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
            stateFn(prev => [...prev, {...item}]);
        } else if (Array.isArray(item)) {
            stateFn(prev => [...prev, ...item]);
        } else {
            stateFn(prev => [...prev, item]);
        }
    }
;

export {
    handleUpdate,
    handleAddToArray,
    upsertArray,
    handleReplaceArray,
    handleReplaceArrayItem,
    handleRemoveFromArray,
    handleUpdateArray,
    handleAddToStateArray
};
