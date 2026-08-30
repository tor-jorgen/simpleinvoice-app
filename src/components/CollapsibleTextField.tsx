import { Button, Collapse, TextField } from '@mui/material';
import React, { MouseEventHandler } from 'react';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';

interface CollapsibleTextFieldProps {
  value: string;
  onExpandCollapse: MouseEventHandler<HTMLButtonElement>;
  onTextChanged: (text: string) => void;
  expanded: boolean;
  disabled?: boolean;
  label: string;
  rows: number;
}

const CollapsibleTextField = ({
  value,
  onExpandCollapse,
  onTextChanged,
  expanded,
  disabled,
  label,
  rows,
}: CollapsibleTextFieldProps) => {
  return (
    <>
      <Button
        onClick={onExpandCollapse}
        startIcon={
          <ExpandMoreIcon
            sx={{
              transform: expanded && !disabled ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s',
            }}
          />
        }
        disabled={disabled}
        sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
      >
        {label}
      </Button>
      <Collapse in={expanded && !disabled}>
        <TextField
          name="comment"
          value={value}
          label={label}
          onChange={(e) => onTextChanged(e.target.value)}
          fullWidth
          multiline
          rows={rows}
          sx={{ mt: 1 }}
          disabled={disabled}
        />
      </Collapse>
    </>
  );
};

export default CollapsibleTextField;
