import React from "react";
import {Box, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Select} from "@mui/material";
import * as PropTypes from "prop-types";

class TagControl extends React.Component {
    render() {
        return <FormControl sx={{flex: 1, ...this.props.sx}} margin="normal" disabled={this.props.disabled}>
            <InputLabel>{this.props.label}</InputLabel>
            <Select
                sx={{padding: 0, mb: 0, mt: 0}}
                multiple
                name="tags"
                value={this.props.selectedTags}
                onChange={this.props.onChange}
                input={<OutlinedInput label={this.props.label}/>}
                renderValue={(selected) => (
                    <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5, padding: 0}}>
                        {selected.map((value) => (
                            <Chip sx={{padding: 0, mb: 0, mt: 0}} key={value.id} label={value.name}/>
                        ))}
                    </Box>
                )}
            >
                {this.props.tags.map((tag) => (
                    <MenuItem key={tag.id} value={tag}>{tag.name}</MenuItem>
                ))}
            </Select>
        </FormControl>;
    }
}

TagControl.propTypes = {
    sx: PropTypes.object,
    disabled: PropTypes.bool,
    label: PropTypes.any,
    onChange: PropTypes.func,
    selectedTags: PropTypes.arrayOf(PropTypes.any),
    tags: PropTypes.arrayOf(PropTypes.any),
};

export const tagsToAdd = (event) => {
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

export default TagControl;
