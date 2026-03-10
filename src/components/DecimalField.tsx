import { TextField } from '@mui/material';
import React, { ChangeEvent, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { getDecimalSeparator } from '../utils/localUtils.ts';
import RequiredLabel from './RequiredLabel.tsx';
import { ComponentType } from './ComponentType.ts';
import Decimal from 'decimal.js';
import DecimalNumber from '../model/DecimalNumber.ts';

interface DecimalFieldProps {
  name: string;
  labelKey: string;
  required?: boolean;
  value: DecimalNumber;
  disabled?: boolean;
  maxLength?: number;
  error?: boolean;
  helperText?: string;
  onChange: (type: ComponentType, name: string, value: DecimalNumber) => void;
}

const DecimalField = ({
  name,
  labelKey,
  required = false,
  value,
  disabled = false,
  maxLength = 100,
  error,
  helperText,
  onChange,
}: DecimalFieldProps) => {
  const { t, i18n } = useTranslation();

  const decimalSeparator: string = useMemo(() => {
    return getDecimalSeparator(i18n.resolvedLanguage);
  }, [i18n.resolvedLanguage]);

  const decimalPattern = useMemo(() => {
    const separator = decimalSeparator ? `\\${decimalSeparator}?` : '';
    return new RegExp(String.raw`^(\d*${separator})?\d*$`);
  }, [decimalSeparator]);

  const label = required ? RequiredLabel({ label: t(labelKey) }) : <span>{t(labelKey)}</span>;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    let value: Decimal | null = null;
    let stringValue: string = '';
    if (event.target.value !== '' && event.target.value !== decimalSeparator) {
      // Replace with internal separators
      stringValue = event.target.value.replace(decimalSeparator, '.');
      value = new Decimal(stringValue);
    }
    return onChange(ComponentType.DECIMAL, event.target.name, { value, displayValue: event.target.value });
  };

  return (
    <TextField
      name={name}
      label={label}
      value={value.displayValue}
      error={error}
      helperText={helperText}
      onChange={handleChange}
      type="text"
      slotProps={{
        input: {
          inputMode: 'numeric',
          onInput: (e: React.InputEvent<HTMLDivElement>) => {
            const input = e.target as HTMLInputElement;
            if (!decimalPattern.test(input.value)) {
              // Drop last character if it is not a decimal
              input.value = input.value.slice(0, -1);
            }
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

export default DecimalField;
