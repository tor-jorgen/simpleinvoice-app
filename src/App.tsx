import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import Households from './pages/Households.tsx';
import Products from './pages/Products.tsx';
import Invoices from './pages/Invoices.tsx';
import Settings from './pages/Settings.tsx';
import GenerateInvoice from './pages/GenerateInvoice.tsx';
import UserSettings from './pages/UserSettings.tsx';
import Login from './components/Login.tsx';
import SidebarMenu from './components/SidebarMenu.tsx';
import Users from './pages/Users.tsx';
import OpenInvoices from './pages/OpenInvoices.tsx';
import { ThemeContextProvider } from './store/ThemeContext.tsx';
import './App.css';
import Maintenance from './pages/Maintenance.tsx';
import Tags from './pages/Tags.tsx';
import { Box, Button, CssBaseline, Typography } from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { getLocale } from './utils/localUtils.ts';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { SettingsProvider } from './store/SettingsContext.tsx';
// import { SettingsProvider } from './settings/SettingsContext';

const appVersion = import.meta.env.VITE_APP_VERSION || 'N/A';

const applicationName = 'Simple Invoice ' + appVersion;

// function HomePage() {
//   const theme = useTheme();
//   const { t } = useTranslation();
//
//   return (
//     <Container className="App">
//       <Typography variant="h3" gutterBottom>
//         {t('appTitle')}
//       </Typography>
//       {/* Navigation buttons removed, now in SidebarMenu */}
//     </Container>
//   );
// }

// function useLoginStatus() {
//   const [isLoggedIn, setIsLoggedIn] = useState(() => hasSessionCookie());
//
//   useEffect(() => {
//     const checkLogin = () => setIsLoggedIn(hasSessionCookie());
//     window.addEventListener('storage', checkLogin);
//     window.addEventListener('focus', checkLogin);
//     // Also poll every 10 seconds in case session expires
//     const interval = setInterval(checkLogin, 10000);
//     return () => {
//       window.removeEventListener('storage', checkLogin);
//       window.removeEventListener('focus', checkLogin);
//       clearInterval(interval);
//     };
//   }, []);
//
//   return [isLoggedIn, setIsLoggedIn];
// }

interface HeaderProps {
  _isLoggedIn: boolean;
  _onLogout: () => void;
  collapsed: boolean;
}

function Header({ _isLoggedIn, _onLogout, collapsed = false }: Readonly<HeaderProps>) {
  const navigate = useNavigate();
  // const _handleLogout = (e) => {
  //   e.preventDefault();
  //   localStorage.removeItem('userLoggedIn');
  //   if (onLogout) onLogout();
  //   window.location.href = 'http://localhost:8080/logout';
  // };

  const headerSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    px: 2,
    py: 1,
    bgcolor: 'background.paper',
    borderBottom: 1,
    borderColor: 'divider',
    position: 'fixed',
    top: 0,
    right: 0,
    left: { xs: 0, sm: collapsed ? '64px' : '220px' },
    zIndex: 1100,
    transition: 'left 0.2s ease-in-out',
    minHeight: 64,
    '@media (min-width: 600px)': {
      left: collapsed ? '64px' : '220px',
    },
  };

  return (
    <Box sx={headerSx}>
      <Box sx={{ flex: 1 }} />
      <Typography
        variant="h6"
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          fontWeight: 600,
          letterSpacing: 1,
          color: 'primary.main',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {applicationName}
      </Typography>
      <Box>
        <Button color="inherit" onClick={() => navigate('/user-settings')}>
          Settings
        </Button>
        {/*                 {isLoggedIn ? ( */}
        {/*                     <Button color="inherit" onClick={handleLogout}>Logout</Button> */}
        {/*                 ) : ( */}
        {/*                     <Button color="inherit" onClick={() => navigate('/login')}>Login</Button> */}
        {/*                 )} */}
      </Box>
    </Box>
  );
}

function AppContent() {
  // const [isLoggedIn, setIsLoggedIn] = useLoginStatus(); // TODO: Fix login
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  return (
    <Router>
      <CssBaseline />
      <Header _isLoggedIn={isLoggedIn} _onLogout={() => setIsLoggedIn(false)} collapsed={sidebarCollapsed} />
      <Box sx={{ display: 'flex' }}>
        <SidebarMenu onToggleCollapse={setSidebarCollapsed} />
        <Box
          sx={{
            position: 'absolute',
            top: '64px',
            left: { xs: 0, sm: sidebarCollapsed ? '64px' : '220px' },
            right: 0,
            bottom: 0,
            bgcolor: 'background.default',
            transition: 'left 0.2s ease-in-out',
            overflowY: 'auto',
            '& > *': {
              maxWidth: '100%',
              width: '100%',
              px: { xs: 2, sm: 3 },
              boxSizing: 'border-box',
            },
          }}
        >
          {/*<Box sx={{flex: 1, minHeight: '100vh', bgcolor: 'background.default'}}>*/}
          <Routes>
            <Route path="/" element={<OpenInvoices />} />
            <Route path="/open-invoices" element={<OpenInvoices />} />
            <Route path="/households" element={<Households />} />
            <Route path="/products" element={<Products />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/:id" element={<Invoices />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/generate-invoice" element={<GenerateInvoice />} />
            <Route path="/user-settings" element={<UserSettings />} />
            <Route path="/users" element={<Users />} />
            <Route path="/tags" element={<Tags />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route
              path="/login"
              element={
                <Login
                  _onLogin={() => {
                    localStorage.setItem('userLoggedIn', 'true');
                    setIsLoggedIn(true);
                  }}
                />
              }
            />
          </Routes>
        </Box>
      </Box>
    </Router>
  );
}

function App() {
  return (
    <ThemeContextProvider>
      <SettingsProvider>
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={getLocale().locale}>
          <AppContent />
        </LocalizationProvider>
      </SettingsProvider>
    </ThemeContextProvider>
  );
}

export default App;
