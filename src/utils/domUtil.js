/**
 * Set focus on an item in the DOM.
 *
 * Sometimes we have to wait for components to get mounted before we can focus. Retry 5 times.
 * @param item the item to focus on
 * @param iteration how many times we have tried to set the focus
 */
const focus = (item, iteration) => {
  if (item) {
    item.focus();
    return;
  }
  if (iteration && iteration === 5) return;

  let i = iteration ? iteration : 0;
  setTimeout(
    () => {
      if (item) {
        item.focus();
      } else {
        focus(item, i + 1);
      }
    },
    5 * (i + 1),
  );
};

/**
 * Set focus on an item in the DOM.
 *
 * @param itemRef reference to the item to focus on, or reference to a list of items, in which case the last will be focused
 */
const focusItem = (itemRef) => {
  const item =
    itemRef.current && Array.isArray(itemRef.current)
      ? itemRef.current[itemRef.current.length - 1]
      : itemRef.current
        ? itemRef.current
        : null;
  if (item) {
    focus(item);
  }
};

export { focusItem };

// try {
//     // If empty, set caret to start
//     if (node.value.length === 0) {
//         node.setSelectionRange(0, 0);
//     } else {
//         // Otherwise, select end
//         node.setSelectionRange(node.value.length, node.value.length);
//     }
// } catch {
// }
