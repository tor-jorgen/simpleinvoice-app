import React, {useState} from 'react';
import {
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Tooltip
} from '@mui/material';
import {useLocation, useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import MenuIcon from '@mui/icons-material/Menu';
import GroupIcon from '@mui/icons-material/Group';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SettingsIcon from '@mui/icons-material/Settings';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SidebarLogo from './SidebarLogo';

const drawerWidth = 220;
const collapsedWidth = 64;

function SidebarMenu({onToggleCollapse}) {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const {t} = useTranslation();

    const handleToggleCollapse = () => {
        const newCollapsed = !collapsed;
        setCollapsed(newCollapsed);
        if (onToggleCollapse) {
            onToggleCollapse(newCollapsed);
        }
    };

    const menuItems = [
        {text: t('sidebar.open_invoices', 'Open Invoices'), icon: <MarkEmailUnreadIcon/>, path: '/open-invoices'},
        {text: t('sidebar.register_invoices', 'Register Invoices'), icon: <ReceiptIcon/>, path: '/invoices'},
        {text: t('sidebar.generate_invoices', 'Generate Invoices'), icon: <AddCircleIcon/>, path: '/generate-invoice'},
        {text: t('sidebar.register_households', 'Register Households'), icon: <GroupIcon/>, path: '/households'},
        {text: t('sidebar.register_products', 'Register Products'), icon: <Inventory2Icon/>, path: '/products'},
        {divider: true},
        {text: t('sidebar.register_tags', 'Register Tags'), iconName: 'label', path: '/tags'},
        {text: t('sidebar.register_users', 'Register Users'), icon: <PersonAddIcon/>, path: '/users'},
        {text: t('sidebar.maintenance', 'Maintenance'), iconName: 'build', path: '/maintenance'},
        {text: t('sidebar.settings', 'Settings'), icon: <SettingsIcon/>, path: '/settings'},
    ];

    function getListItemIcon(item) {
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
                        height: '100%'
                    },
                    '& svg': {
                        fontSize: '1.5rem',
                        width: '1.5rem',
                        height: '1.5rem'
                    }
                }}
            >
                {item.icon ? item.icon : <span className="material-symbols-outlined">{item.iconName}</span>}
            </ListItemIcon>
        );
    }

    function getListItem(item) {
        const isSelected = location.pathname === item.path ||
            (location.pathname === '/' && item.path === '/open-invoices');
        return (
            <ListItem
                key={item.text}
                button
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
                {!collapsed && <ListItemText primary={item.text}/>}
            </ListItem>
        );
    }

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
            <Toolbar disableGutters sx={{minHeight: 56, px: 0, justifyContent: 'flex-start', position: 'relative'}}>
                <Tooltip
                    title={collapsed ? t('sidebar.expand_menu', 'Expand menu') : t('sidebar.collapse_menu', 'Collapse menu')}>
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
                                transform: 'scale(1.1)'
                            }
                        }}
                    >
                        {collapsed ? <MenuIcon/> : <MenuOpenIcon/>}
                    </IconButton>
                </Tooltip>
            </Toolbar>
            <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2, px: 0}}>
                <SidebarLogo collapsed={collapsed}/>
            </Box>
            <Divider/>
            <List>
                {menuItems.map((item, idx) =>
                    item.divider ? <Divider key={idx} sx={{my: 1}}/> : getListItem(item)
                )}
            </List>
        </Drawer>
    );
}

export default SidebarMenu;
