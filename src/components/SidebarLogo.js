import React from 'react';
import { Box } from '@mui/material';
import logo from '../logo.svg';

function SidebarLogo({ collapsed }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2, px: 0 }}>
      <img src={logo} alt="Logo"  style={{ height: 80, width: 80, transition: 'width 0.2s', objectFit: 'contain' }} />
    </Box>
  );
}

export default SidebarLogo;
