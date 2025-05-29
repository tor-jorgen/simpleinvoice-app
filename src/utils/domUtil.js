/**
 * Set focus on an item in the DOM.
 *
 * Sometimes we have to wait for components to get mounted before we can focus. Retry 5 times.
 * @param itemRef reference to the item to focus on
 * @param iteration how many times we have iterated
 */
const focusItem = (itemRef, iteration) => {
    if (itemRef.current) {
        itemRef.current.focus();
        return;
    }
    if (iteration && iteration === 5) return;

    let i = iteration ? iteration : 0;
    setTimeout(() => {
        if (itemRef.current) {
            itemRef.current.focus();
        } else {
            focusItem(itemRef, i + 1);
        }
    }, 5 * (i + 1));
}

export {focusItem};

// Set cursor at the end of the text
// try {
//     if (el.value.length === 0) {
//         el.setSelectionRange(0, 0);
//     } else {
//         el.setSelectionRange(el.value.length, el.value.length);
//     }
// } catch {
// }
