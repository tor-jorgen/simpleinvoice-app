/**
 * Add an array to a state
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
 * Update an array in a state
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

export {handleAddToArray, handleUpdateArray, handleReplaceArray, handleRemoveFromArray};
