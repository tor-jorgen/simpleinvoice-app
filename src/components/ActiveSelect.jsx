import React from "react";
import {useTranslation} from "react-i18next";
import ListSelect from "./ListSelect";

const ActiveSelect = ({label, value, disabled, onChange}) => {
    const {t} = useTranslation();

    const items = [
        {value: 'all', label: t('active.all')},
        {value: 'true', label: t('active.true')},
        {value: 'false', label: t('active.false')}
    ]

    return (
        <ListSelect label={label} items={items} value={value} disabled={disabled} onChange={onChange}/>
    );
}

export default ActiveSelect;
