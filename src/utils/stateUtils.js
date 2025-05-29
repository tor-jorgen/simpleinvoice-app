/**
 * Update a value in a state object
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
 * Add an array to a state object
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
 * Update an array in a state object
 *
 * @param state the state to update
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param property the property of an object in the array to update
 * @param index the index of the object in the array to update
 * @param value the value to update to
 */
const handleUpdateArray = (state, stateFn, array, property, index, value) => {
    const newlines = [...state[array]];
    newlines[index] = {
        ...newlines[index],
        [property]: value
    };
    stateFn(prev => ({
        ...prev,
        [array]: newlines
    }));
};

const handleUpdateArray2 = (stateFn, array, index, property, value) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].map((p, i) => i === index ? {...p, [property]: value} : p),
        // ...prev,
        // persons: prev.persons.map((p, i) => i === index ? {...p, [property]: value} : p),
    }));
};

/**
 * Add or update object in array
 *
 * @param stateFn the function to set the state
 * @param object the of the object to add/update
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
 * Replace all the values in an array
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param values the values to replace with
 */
const handleReplaceArray = (stateFn, array, values) => {
    stateFn(prev => ({
        ...prev,
        [array]: values
    }));
};

/**
 * Replace all the values for an object in an array
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param index the index of the object in the array to update
 * @param values the values to replace with
 */
const handleReplaceArrayItem = (stateFn, array, index, values) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].map((p, i) => i === index ? values : p)
    }));
};

/**
 * Remove an item from an array
 *
 * @param stateFn the function to set the state
 * @param array the name of the array to update
 * @param index the index of the object in the array to remove
 */
const handleRemoveFromArray = (stateFn, array, index) => {
    stateFn(prev => ({
        ...prev,
        [array]: prev[array].filter((_, i) => i !== index)
    }));
};

export {
    handleUpdate,
    handleAddToArray,
    handleUpdateArray,
    upsertArray,
    handleReplaceArray,
    handleReplaceArrayItem,
    handleRemoveFromArray,
    handleUpdateArray2
};
