import {Box, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Select} from "@mui/material";
import React from "react";
import PropTypes from "prop-types";
import useTags from "../api/tag";

function TagControl({sx, disabled, label, onChange, selectedTags}) {
    const tags = useTags(true)

    const tagsToAdd = (selectedTags) => {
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

    const handleTagsChanged = (event) => {
        event.target.value = tagsToAdd(event.target.value);
        onChange(event);
    };

    const stripEmpty = (array) => {
        return array.filter((value, i) => value.name !== '')
    };

    return (
        <FormControl sx={{sx}} fullWidth margin="normal" disabled={disabled}>
            <InputLabel>{label}</InputLabel>
            <Select
                multiple
                name="tags"
                value={stripEmpty(selectedTags)}
                onChange={handleTagsChanged}
                input={<OutlinedInput label={label}/>}
                renderValue={(selected) => (
                    <Box>
                        {selected.map((value) => (
                            <Chip size="small" key={value.id} label={value.name}/>
                        ))}
                    </Box>
                )}
            >
                {tags ? tags.map((tag) => (
                    <MenuItem key={tag.id} value={tag}>{tag.name}</MenuItem>
                )) : (<></>)}
            </Select>
        </FormControl>
    );
}

TagControl.propTypes = {
    sx: PropTypes.object,
    disabled: PropTypes.bool,
    label: PropTypes.any,
    onChange: PropTypes.func,
    selectedTags: PropTypes.arrayOf(PropTypes.any),
};

TagControl.defaultProps = {
    sx: {},
    disabled: false,
};

export default TagControl;
