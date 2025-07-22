import {FormControl, InputLabel, MenuItem, Select} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import RequiredLabel from "./RequiredLabel";

const Selector = ({name, current, labelKey, required, disabled, selectables, onChange}) => {
    const {t} = useTranslation();
    return (
        <FormControl fullWidth margin="normal">
            {required ?
                <InputLabel>
                    <RequiredLabel label={t(labelKey)}/>
                </InputLabel>
                : <InputLabel>{t(labelKey)}</InputLabel>
            }
            <Select
                name={name}
                value={current}
                label={t(labelKey)}
                disabled={disabled}
                onChange={onChange}
            >
                {selectables.map(selectable => (
                    <MenuItem value={selectable.value}>{t(selectable.labelKey)}</MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

export default Selector;
