import { FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from '@mui/material';
import React from 'react';
import { useTranslation } from 'react-i18next';
import RequiredLabel from './RequiredLabel.tsx';
import Selectable from '../model/Selectable.ts';

interface SelectorProps<T> {
  name: string;
  current: T & Selectable;
  labelKey: string;
  required?: boolean;
  disabled?: boolean;
  selectables: Array<T & Selectable>;
  onChange: (name: string, value: T) => void;
}

/**
 * Handle selection of a selectable item, typically from an enum
 * @param name
 * @param current
 * @param labelKey
 * @param required
 * @param disabled
 * @param selectables
 * @param onChange
 * @constructor
 */
const Selector = <T,>({
  name,
  current,
  labelKey,
  required = false,
  disabled = false,
  selectables,
  onChange,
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
      <Select name={name} value={current.value} label={t(labelKey)} disabled={disabled} onChange={handleChange}>
        {selectables.map((selectable) => (
          <MenuItem key={selectable.value} value={selectable.value}>
            {t(selectable.labelKey)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default Selector;
