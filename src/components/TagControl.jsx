import {Box, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Select} from "@mui/material";
import React, {useEffect, useState} from "react";
import {API_BASE_URL} from "./Const";
import PropTypes from "prop-types";

function TagControl({sx, disabled, label, onChange, selectedTags}) {
    const [tags, setTags] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE_URL}/tags?active_only=true`)
            .then(res => res.json())
            .then(data => {
                if (data && Array.isArray(data.tags)) {
                    setTags(data.tags);
                } else {
                    setTags([]);
                }
            })
            .catch(() => setTags([]));
    }, []);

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
                sx={{padding: 0, mb: 0, mt: 0}}
                multiple
                name="tags"
                value={stripEmpty(selectedTags)}
                onChange={handleTagsChanged}
                input={<OutlinedInput label={label}/>}
                renderValue={(selected) => (
                    <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5, padding: 0}}>
                        {selected.map((value) => (
                            <Chip size="small" sx={{padding: 0, mb: 0, mt: 0}} key={value.id} label={value.name}/>
                        ))}
                    </Box>
                )}
            >
                {tags.map((tag) => (
                    <MenuItem key={tag.id} value={tag}>{tag.name}</MenuItem>
                ))}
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
