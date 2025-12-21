import { CircularProgress } from '@mui/material';
import React from 'react';

const Spinner = () => {
  return (
    <CircularProgress
      size={24}
      sx={{
        color: 'primary.main',
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: '-12px',
        marginLeft: '-12px',
      }}
    />
  );
};

export default Spinner;
