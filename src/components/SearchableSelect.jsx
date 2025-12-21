import React from 'react';
import { TextField, Autocomplete } from '@mui/material';

/**
 * Generic searchable dropdown component for use with MUI Autocomplete.
 * @param {Array} options - Array of { label, value, ... } objects.
 * @param {string|number} value - Current selected value.
 * @param {function} onChange - Handler for value change.
 * @param {string} label - Label for the field.
 * @param {boolean} disabled - If true, disables the field.
 * @param {string} [helperText] - Helper or error text.
 * @param {boolean} [error] - If true, marks as error.
 * @param {string} [id] - Optional id for the field.
 * @param {string} [name] - Optional name for the field.
 * @param {React.Ref} [inputRef] - Optional ref for the input field.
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
}) => {
  // Find the option object for the current value
  const selectedOption = options.find((opt) => opt.value === value) || null;
  return (
    <Autocomplete
      options={options}
      getOptionLabel={(option) => (option && option.label ? option.label : '')}
      isOptionEqualToValue={(option, val) => option.value === val.value}
      value={selectedOption}
      onChange={(_, newValue) => onChange(newValue ? newValue.value : '')}
      disabled={disabled}
      onKeyDown={(event) => {
        if (event.key === 'Tab' && document.activeElement && event.currentTarget.contains(document.activeElement)) {
          // If an option is highlighted, select it before tabbing away
          const listbox = event.currentTarget.querySelector('ul[role="listbox"]');
          if (listbox) {
            const selected = listbox.querySelector('[aria-selected="true"]');
            if (selected) {
              selected.click();
            }
          }
        }
      }}
      renderOption={(props, option) => {
        const { key, ...rest } = props;
        return (
          <li key={key} {...rest}>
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
          InputLabelProps={{
            shrink: true,
            disableAnimation: true,
          }}
          hiddenLabel
          error={error}
          helperText={helperText}
          id={id}
          name={name}
          inputRef={inputRef}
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
