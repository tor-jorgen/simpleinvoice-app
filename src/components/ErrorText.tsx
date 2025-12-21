import { Typography } from '@mui/material';
import React from 'react';
import { Theme } from '@mui/material/styles';
import { SxProps } from '@mui/system';

interface ErrorTextProps {
  text: string;
  sx?: SxProps<Theme>;
}

const ErrorText = ({ text, sx = { mb: 0 }, ...props }: ErrorTextProps) => {
  return (
    <Typography color="error" sx={sx} {...props}>
      {text}
    </Typography>
  );
};

export default ErrorText;
