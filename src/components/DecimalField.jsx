import {TextField} from "@mui/material";
import React, {useContext, useMemo} from "react";
import {useTranslation} from "react-i18next";
import {getDecimalSeparator} from "../utils/localUtils";
import {MuiPickersAdapterContext} from '@mui/x-date-pickers/LocalizationProvider';
import RequiredLabel from "./RequiredLabel";


const DecimalField = ({name, labelKey, required, value, disabled, maxLength, error, helperText, onChange}) => {
    const {t} = useTranslation();

    const context = useContext(MuiPickersAdapterContext);

    const decimalPattern = useMemo(() => {
        const decimalSeparator = getDecimalSeparator(context.utils.locale.code);
        return new RegExp(`^[0-9${decimalSeparator ? `\\${decimalSeparator}?` : ''}]*$`);
    }, [context.utils.locale.code]);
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
                        if (e.target.value && !decimalPattern.test(e.target.value)) {
                            e.target.value = e.target.value.slice(0, e.target.value.length - 1);
                        }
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

export default DecimalField;
