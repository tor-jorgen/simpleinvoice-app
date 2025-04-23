import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import {
  Container,
  Button,
  Box,
  Typography,
  IconButton,
  useTheme,
  CssBaseline,
} from '@mui/material';
import { 
  Group as GroupIcon, 
  Inventory2 as Inventory2Icon, 
  Receipt as ReceiptIcon, 
  AddCircle as AddCircleIcon, 
  Settings as SettingsIcon 
} from '@mui/icons-material';
import Households from './components/Households';
import Products from './components/Products';
import Invoices from './components/Invoices';
import Settings from './components/Settings';
import GenerateInvoice from './components/GenerateInvoice';
import UserSettings from './components/UserSettings';
import Login from './components/Login';
import { ThemeContextProvider } from './theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import './i18n';
import './App.css';
import { hasSessionCookie } from './utils/session';

function HomePage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  
  return (
    <Container className="App">
      <Typography variant="h3" gutterBottom>
        {t('appTitle')}
      </Typography>
      <Box className="button-container" sx={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'stretch', width: '100%', maxWidth: 500, mx: 'auto', my: 5 }}>
        <Button
          className="register-button"
          onClick={() => navigate('/households')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.primary.main }}
          startIcon={<GroupIcon />}
        >
          Register Households
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/products')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.products }}
          startIcon={<Inventory2Icon />}
        >
          {t('buttons.registerProducts')}
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/invoices')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.invoices }}
          startIcon={<ReceiptIcon />}
        >
          {t('buttons.registerInvoices')}
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/generate-invoice')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.invoices }}
          startIcon={<AddCircleIcon />}
        >
          Generate invoices
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/settings')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.primary.main }}
          startIcon={<SettingsIcon />}
        >
          Settings
        </Button>
      </Box>
    </Container>
  );
}

function useLoginStatus() {
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => hasSessionCookie());

  React.useEffect(() => {
    const checkLogin = () => setIsLoggedIn(hasSessionCookie());
    window.addEventListener('storage', checkLogin);
    window.addEventListener('focus', checkLogin);
    // Also poll every 10 seconds in case session expires
    const interval = setInterval(checkLogin, 10000);
    return () => {
      window.removeEventListener('storage', checkLogin);
      window.removeEventListener('focus', checkLogin);
      clearInterval(interval);
    };
  }, []);

  return [isLoggedIn, setIsLoggedIn];
}

function Header({ isLoggedIn, onLogout }) {
  const navigate = useNavigate();
  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('userLoggedIn');
    if (onLogout) onLogout();
    window.location.href = 'http://localhost:8080/logout';
  };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Typography variant="h5" sx={{ cursor: 'pointer' }} onClick={() => navigate('/')}>Simple Invoice</Typography>
      <Box>
        <Button color="inherit" onClick={() => navigate('/user-settings')}>Settings</Button>
        {isLoggedIn ? (
          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        ) : (
          <Button color="inherit" onClick={() => navigate('/login')}>Login</Button>
        )}
      </Box>
    </Box>
  );
}

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useLoginStatus();

  return (
    <Router>
      <CssBaseline />
      <Header isLoggedIn={isLoggedIn} onLogout={() => setIsLoggedIn(false)} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/households" element={<Households />} />
        <Route path="/products" element={<Products />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/generate-invoice" element={<GenerateInvoice />} />
        <Route path="/user-settings" element={<UserSettings />} />
        <Route path="/login" element={<Login onLogin={() => {
          localStorage.setItem('userLoggedIn', 'true');
          setIsLoggedIn(true);
        }} />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <ThemeContextProvider>
      <AppContent />
    </ThemeContextProvider>
  );
}

export default App;
