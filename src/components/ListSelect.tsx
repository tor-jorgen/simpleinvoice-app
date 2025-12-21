import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import React from 'react';

interface ListSelectProps {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}
const ListSelect = ({ label, items, value, disabled, onChange }: ListSelectProps) => {
  return (
    <FormControl fullWidth size="small" disabled={disabled}>
      <InputLabel>{label}</InputLabel>
      <Select fullWidth value={value} label={label} onChange={(e) => onChange(e.target.value)}>
        {items.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default ListSelect;
