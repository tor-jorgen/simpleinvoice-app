import {TextField} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import RequiredLabel from "./RequiredLabel";

const IntegerField = ({
                          name,
                          labelKey,
                          required,
                          value,
                          disabled,
                          minValue,
                          maxLength,
                          error,
                          helperText,
                          onChange
                      }) => {
    const {t} = useTranslation();
    const label = (required ? RequiredLabel({label: t(labelKey)}) : <span>{t(labelKey)}</span>);
    return (
        <TextField
            name={name}
            label={label}
            value={value}
            error={error}
            helperText={helperText}
            onChange={onChange}
            type="text"
            slotProps={{
                input: {
                    inputMode: 'numeric',
                    onInput: (e) => {
                        if (e.target.value && !/^[0-9]*$/.test(e.target.value)) {
                            e.target.value = e.target.value.slice(0, e.target.value.length - 1);
                        }
                        // const int = parseInt(e.target.value, 10);
                        // if (isNaN(int) || int < minValue) {
                        //     e.target.value = minValue;
                        // }
                        if (e.target.value.length > maxLength) {
                            e.target.value = e.target.value.slice(0, maxLength);
                        }
                    },
                }
            }}
            disabled={disabled}
        />
    );
}

export default IntegerField;
