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
      <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
        <IconButton onClick={() => navigate('/settings')} color="inherit">
          <SettingsIcon />
        </IconButton>
      </Box>
      <Typography variant="h3" gutterBottom>
        {t('appTitle')}
      </Typography>
      <Box className="button-container">
        <Button
          className="register-button"
          onClick={() => navigate('/households')}
          variant="contained"
          size="large"
          sx={{ backgroundColor: theme.palette.primary.main, mb: 2 }}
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
          sx={{ backgroundColor: theme.palette.custom.invoices, mt: 2 }}
        >
          Generate invoices
        </Button>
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
