import {FormControl, InputLabel, MenuItem, Select} from "@mui/material";
import React from "react";

const ListSelect = ({label, items, value, disabled, onChange}) => {
    return (
        <FormControl fullWidth size="small" disabled={disabled}>
            <InputLabel>{label}</InputLabel>
            <Select
                fullWidth
                labelId="inactive-filter-label"
                id="inactive-filter"
                value={value}
                label={label}
                onChange={e => onChange(e.target.value)}
                variant={"filled"}>
                {items.map(item => (
                    <MenuItem value={item.value}>{item.label}</MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

export default ListSelect;
