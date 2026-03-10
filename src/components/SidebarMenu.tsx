import React, { useState } from 'react';
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import MenuIcon from '@mui/icons-material/Menu';
import GroupIcon from '@mui/icons-material/Group';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SettingsIcon from '@mui/icons-material/Settings';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import LabelIcon from '@mui/icons-material/Label';
import BuildIcon from '@mui/icons-material/Build';
import SidebarLogo from './SidebarLogo.tsx';

const drawerWidth = 220;
const collapsedWidth = 64;
const initialPage = 'open-invoices';

interface SidebarMenuProps {
  onToggleCollapse: (collapsed: boolean) => void;
}

interface MenuItem {
  text: string;
  icon?: React.ReactNode;
  iconName?: string;
  path: string;
  isDivider?: boolean;
}

const SidebarMenu = ({ onToggleCollapse }: SidebarMenuProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useTranslation();

  const menuItems: MenuItem[] = [
    { text: t('sidebar.open_invoices'), icon: <MarkEmailUnreadIcon />, path: '/open-invoices' },
    { text: t('sidebar.register_invoices'), icon: <ReceiptIcon />, path: '/invoices' },
    { text: t('sidebar.generate_invoices'), icon: <AddCircleIcon />, path: '/generate-invoice' },
    { text: t('sidebar.register_households'), icon: <GroupIcon />, path: '/households' },
    { text: t('sidebar.register_products'), icon: <Inventory2Icon />, path: '/products' },
    { isDivider: true, text: '', path: '' },
    { text: t('sidebar.register_tags'), icon: <LabelIcon />, path: '/tags' },
    //         {text: t('sidebar.register_users'), icon: <PersonAddIcon/>, path: '/users'},
    { text: t('sidebar.maintenance'), icon: <BuildIcon />, path: '/maintenance' },
    { text: t('sidebar.settings'), icon: <SettingsIcon />, path: '/settings' },
  ];

  const handleToggleCollapse = () => {
    const newCollapsed = !collapsed;
    setCollapsed(newCollapsed);
    if (onToggleCollapse) {
      onToggleCollapse(newCollapsed);
    }
  };

  const getListItemIcon = (item: MenuItem) => {
    return (
      <ListItemIcon
        sx={{
          minWidth: 0,
          mr: collapsed ? 0 : 2,
          justifyContent: 'center',
          width: collapsed ? '100%' : '24px',
          '& .material-symbols-outlined': {
            fontSize: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
          },
          '& svg': {
            fontSize: '1.5rem',
            width: '1.5rem',
            height: '1.5rem',
          },
        }}
      >
        {item.icon ? item.icon : <span className="material-symbols-outlined">{item.iconName}</span>}
      </ListItemIcon>
    );
  };

  const getListItem = (item: MenuItem) => {
    const selectedPage = location.pathname.split('/')[1];
    const itemPage = item.path.split('/')[1];
    const isSelected = selectedPage === itemPage || (selectedPage === '' && itemPage === initialPage);
    return (
      <ListItemButton
        key={item.text}
        selected={isSelected}
        onClick={() => navigate(item.path)}
        sx={{
          px: collapsed ? 0 : 3,
          mx: collapsed ? 0 : 1,
          my: 0.5,
          minHeight: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          borderRadius: 1,
          width: collapsed ? '200%' : 'auto',
          ...(isSelected && {
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
            '& .MuiListItemIcon-root': {
              color: 'white',
            },
          }),
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        {getListItemIcon(item)}
        {!collapsed && <ListItemText primary={item.text} />}
      </ListItemButton>
    );
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: collapsed ? collapsedWidth : drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: collapsed ? collapsedWidth : drawerWidth,
          boxSizing: 'border-box',
          bgcolor: 'background.default',
          borderRight: 1,
          borderColor: 'divider',
          transition: 'width 0.2s',
          overflowX: 'hidden',
        },
      }}
    >
      <Toolbar disableGutters sx={{ minHeight: 56, px: 0, justifyContent: 'flex-start', position: 'relative' }}>
        <Tooltip title={collapsed ? t('sidebar.expand_menu') : t('sidebar.collapse_menu')}>
          <IconButton
            onClick={handleToggleCollapse}
            size="medium"
            edge="start"
            sx={{
              ml: 0,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              zIndex: 2,
              boxShadow: 1,
              transition: 'all 0.2s',
              '&:hover': {
                transform: 'scale(1.1)',
              },
            }}
          >
            {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2, px: 0 }}>
        <SidebarLogo _collapsed={collapsed} />
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) =>
          item?.isDivider ? <Divider key={`divider-${item.path}`} sx={{ my: 1 }} /> : getListItem(item),
        )}
      </List>
    </Drawer>
  );
};

export default SidebarMenu;
