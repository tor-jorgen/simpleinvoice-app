import { FormControl, FormHelperText, InputLabel, MenuItem, Select, SelectChangeEvent } from '@mui/material';
import React, { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import RequiredLabel from './RequiredLabel.tsx';
import Selectable from '../model/Selectable.ts';

interface SelectorProps<T> {
  name: string;
  current: T & Selectable;
  labelKey: string;
  required?: boolean;
  disabled?: boolean;
  helperText?: string;
  error?: boolean;
  selectables: Array<T & Selectable>;
  onChange: (name: string, value: T) => void;
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
}

/**
 * Handle selection of a selectable item, typically from an enum
 * @param name
 * @param current
 * @param labelKey
 * @param required
 * @param disabled
 * @param helperText Optional. Helper or error text
 * @param error Optional. If true, marks as error
 * @param selectables
 * @param onChange
 * @param inputRef Optional. Ref to the input element
 * @param autoFocus Optional. If true, autofocus the selector
 * @constructor
 */
const Selector = <T,>({
  name,
  current,
  labelKey,
  required = false,
  disabled = false,
  helperText = '',
  error = false,
  selectables,
  onChange,
  inputRef,
  autoFocus = false,
}: SelectorProps<T>) => {
  const { t } = useTranslation();

  const handleChange = (event: SelectChangeEvent) => {
    const selectable = selectables.find((selectable) => selectable.value === event.target.value);
    if (selectable) {
      onChange(name, selectable);
    }
  };

  return (
    <FormControl fullWidth>
      {required ? (
        <InputLabel>
          <RequiredLabel label={t(labelKey)} />
        </InputLabel>
      ) : (
        <InputLabel>{t(labelKey)}</InputLabel>
      )}
      <Select
        name={name}
        value={current.value}
        label={t(labelKey)}
        disabled={disabled}
        inputRef={inputRef}
        error={error}
        onChange={handleChange}
        autoFocus={autoFocus}
      >
        {selectables.map((selectable) => (
          <MenuItem key={selectable.value} value={selectable.value}>
            {t(selectable.labelKey)}
          </MenuItem>
        ))}
      </Select>
      <FormHelperText error={error}>{helperText}</FormHelperText>
    </FormControl>
  );
};

export default Selector;
