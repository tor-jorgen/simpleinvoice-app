import {TextField} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";

const IntegerField = (name, labelKey, required, disabled, value, onChange) => {
    const {t} = useTranslation();
    const label = (<span>
        {t(labelKey)} {required ? <span style={{color: '#d32f2f'}}> *</span> : <></>}
    </span>);
    return (
        <TextField
            name={name}
            label={label}
            value={value}
            onChange={onChange}
            type="number"
            slotProps={{
                input: {
                    inputMode: 'numeric',
                    pattern: '[0-9]*',
                    step: 1,
                    min: 1,
                    // maxLength: 5,
                    onInput: (e) => {
                        if (e.target.value.length > 5) {
                            e.target.value = e.target.value.slice(0, 5);
                        }
                    },
                    onKeyDown: (e) => {
                        if (['e', 'E', '.', '+', '-'].includes(e.key)) {
                            e.preventDefault();
                        }
                    }
                }
            }}
            disabled={disabled}
        />
    );
}
