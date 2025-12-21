import { TextField } from '@mui/material';
import React, { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import RequiredLabel from './RequiredLabel.tsx';
import { ComponentType } from './ComponentType.ts';

interface IntegerFieldProps {
  name: string;
  labelKey: string;
  required?: boolean;
  value: number;
  disabled?: boolean;
  _minValue?: number;
  maxLength: number;
  error?: boolean;
  helperText?: string;
  onChange: (type: ComponentType, name: string, value: number) => void;
}

const handleChange = (
  event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>,
  onChange: (type: ComponentType, name: string, value: number) => void,
) => {
  let value: number = 0;
  if (event.target.value !== '') {
    value = parseInt(event.target.value, 10);
  }

  return onChange(ComponentType.INTEGER, event.target.name, value);
};

const IntegerField = ({
  name,
  labelKey,
  required = false,
  value,
  disabled,
  _minValue,
  maxLength,
  error = false,
  helperText,
  onChange,
}: IntegerFieldProps) => {
  const { t } = useTranslation();
  const label = required ? RequiredLabel({ label: t(labelKey) }) : <span>{t(labelKey)}</span>;
  return (
    <TextField
      name={name}
      label={label}
      value={value}
      error={error}
      helperText={helperText}
      onChange={(e) => handleChange(e, onChange)}
      type="text"
      slotProps={{
        input: {
          inputMode: 'numeric',
          onInput: (e: React.InputEvent<HTMLInputElement>) => {
            const input = e.target as HTMLInputElement;
            if (input.value && !/^[0-9]*$/.test(input.value)) {
              input.value = input.value.slice(0, input.value.length - 1);
            }
            // const int = parseInt(input.value, 10);
            // if (isNaN(int) || int < minValue) {
            //     input.value = minValue;
            // }
            if (input.value.length > maxLength) {
              input.value = input.value.slice(0, maxLength);
            }
          },
        },
      }}
      disabled={disabled}
    />
  );
};

export default IntegerField;
