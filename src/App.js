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
import { Settings as SettingsIcon } from '@mui/icons-material';
import Persons from './components/Persons';
import Products from './components/Products';
import Invoices from './components/Invoices';
import Settings from './components/Settings';
import Households from './components/Households';
import GenerateInvoice from './components/GenerateInvoice';
import UserSettings from './components/UserSettings';
import { ThemeContextProvider } from './theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import './i18n';
import './App.css';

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
        >
          Register Households
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/persons')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.persons }}
        >
          {t('buttons.registerPersons')}
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/products')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.products }}
        >
          {t('buttons.registerProducts')}
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/invoices')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.invoices }}
        >
          {t('buttons.registerInvoices')}
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/generate-invoice')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.custom.invoices }}
        >
          Generate invoices
        </Button>
        <Button
          className="register-button"
          onClick={() => navigate('/settings')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.primary.main }}
        >
          Settings
        </Button>
      </Box>
      <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
        <IconButton onClick={() => navigate('/user-settings')} color="inherit">
          <SettingsIcon />
        </IconButton>
      </Box>
    </Container>
  );
}

function AppContent() {
  return (
    <Router>
      <CssBaseline />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/households" element={<Households />} />
        <Route path="/persons" element={<Persons />} />
        <Route path="/products" element={<Products />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/generate-invoice" element={<GenerateInvoice />} />
        <Route path="/user-settings" element={<UserSettings />} />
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
