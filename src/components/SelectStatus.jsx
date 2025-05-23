import {FormControl, InputLabel, MenuItem, Select} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";

const Status = Object.freeze({
    CREATED: 'CREATED',
    DELIVERED: 'DELIVERED',
    PAID: 'PAID',
    REPLACED: 'REPLACED',
    CANCELLED: 'CANCELLED'
});

const SelectStatus = ({current, selectable, onChange}) => {
    const {t} = useTranslation();
    return (
        <FormControl fullWidth margin="normal">
            <InputLabel>{t('select_status.label')}</InputLabel>
            <Select
                value={current}
                label={t('select_status.label')}
                onChange={onChange}
            >
                {selectable.map(status => (
                    <MenuItem value={status}>{t(`select_status.status.${status}`)}</MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

export default SelectStatus;
export {Status};
