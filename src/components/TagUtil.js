export const tagsChanged = (event) => {
    const selectedTags = event.target.value;
    let tagsToAdd = []

    selectedTags.forEach((selectedTag) => {
        let foundTags = selectedTags.filter((tag) => tag.id === selectedTag.id);
        if (foundTags.length === 1) {
            // Tags that have been added twice should be removed (since the second selection should remove)
            tagsToAdd.push(selectedTag)
        }
    });
    return tagsToAdd;
};
