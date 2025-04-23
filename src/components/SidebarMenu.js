import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import GroupIcon from '@mui/icons-material/Group';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SettingsIcon from '@mui/icons-material/Settings';

const drawerWidth = 220;

const menuItems = [
  { text: 'Register Households', icon: <GroupIcon />, path: '/households' },
  { text: 'Register Products', icon: <Inventory2Icon />, path: '/products' },
  { text: 'Register Invoices', icon: <ReceiptIcon />, path: '/invoices' },
  { text: 'Generate Invoices', icon: <AddCircleIcon />, path: '/generate-invoice' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

function SidebarMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', bgcolor: 'background.default', borderRight: 1, borderColor: 'divider' },
      }}
    >
      <Toolbar />
      <List>
        {menuItems.map((item) => (
          <ListItem button key={item.text} selected={location.pathname === item.path} onClick={() => navigate(item.path)}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}

export default SidebarMenu;
