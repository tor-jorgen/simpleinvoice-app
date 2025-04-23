import React from 'react';
import { Box } from '@mui/material';
import logo from '../logo.svg';

function SidebarLogo({ collapsed }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: collapsed ? 'center' : 'flex-start', alignItems: 'center', py: 2, px: collapsed ? 0 : 2 }}>
      <img src={logo} alt="Logo" style={{ height: 40, width: collapsed ? 40 : 120, transition: 'width 0.2s', objectFit: 'contain' }} />
      {!collapsed && (
        <span style={{ marginLeft: 12, fontWeight: 600, fontSize: 20, color: '#1976d2', whiteSpace: 'nowrap' }}>Simple Invoice</span>
      )}
    </Box>
  );
}

export default SidebarLogo;
