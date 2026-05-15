import React, { Ref } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import Identifiable from '../model/Identifiable.ts';

interface SearchableSelectProps {
  options: Array<{ label: string; value: Identifiable }>;
  value: Identifiable | null;
  onChange: (value: Identifiable | null) => void;
  label: React.ReactNode;
  disabled?: boolean;
  helperText: string;
  error?: boolean;
  id?: string;
  name?: string;
  inputRef: Ref<HTMLInputElement> | null;
  autoFocus?: boolean;
}
/**
 * Generic searchable dropdown component
 * @param options Array of { label, value, ... } objects
 * @param value Current selected value
 * @param onChange Handler for value change
 * @param label Label for the field
 * @param disabled Optional. If true, disables the field
 * @param helperText Optional. Helper or error text
 * @param error Optional. If true, marks as error
 * @param id Optional. ID of the field
 * @param name Optional. Name of the field
 * @param inputRef Optional. Reference to the input field
 * @param autoFocus Optional. If true, the input field will get the focus. Note that the field cannot be disabled
 */
const SearchableSelect = ({
  options,
  value,
  onChange,
  label,
  disabled = false,
  helperText = '',
  error = false,
  id,
  name,
  inputRef,
  autoFocus = false,
}: SearchableSelectProps) => {
  // Find the option object for the current value
  const selectedOption = options.find((opt) => opt.value.id === value?.id) || null;
  return (
    <Autocomplete
      options={options}
      getOptionLabel={(option) => option.label ?? ''}
      isOptionEqualToValue={(option, val) => option.value.id === val.value.id}
      value={selectedOption}
      onChange={(_, newValue) => onChange(newValue?.value ?? null)}
      disabled={disabled}
      onKeyDown={(event) => {
        if (event.key === 'Tab' && document.activeElement && event.currentTarget.contains(document.activeElement)) {
          // If an option is highlighted, select it before tabbing away
          const listBox = event.currentTarget.querySelector('ul[role="listbox"]');
          if (listBox) {
            const selected: HTMLInputElement | null = listBox.querySelector('[aria-selected="true"]');
            if (selected) {
              selected.click();
            }
          }
        }
      }}
      renderOption={(props: { key: React.Key } & React.HTMLAttributes<HTMLLIElement>, option) => {
        const { key, ...otherProps } = props;
        return (
          <li key={key} {...otherProps}>
            {option.label}
          </li>
        );
      }}
      noOptionsText=""
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          variant="outlined"
          hiddenLabel
          error={error}
          helperText={helperText}
          id={id}
          name={name}
          inputRef={inputRef}
          autoFocus={autoFocus}
        />
      )}
      fullWidth
      autoHighlight
      clearOnEscape
      clearOnBlur
      autoSelect
    />
  );
};

export default SearchableSelect;
