import React, { useState, useContext, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  IconButton,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  useTheme,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ColorModeContext } from '../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

function Settings() {
  const navigate = useNavigate();
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const { t, i18n } = useTranslation();
  
  const [defaultDueDays, setDefaultDueDays] = useState(() => {
    const saved = localStorage.getItem('defaultDueDays');
    return saved ? parseInt(saved, 10) : 30;
  });

  const [lastInvoiceNumber, setLastInvoiceNumber] = useState(() => {
    const saved = localStorage.getItem('lastInvoiceNumber');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('defaultDueDays', defaultDueDays.toString());
  }, [defaultDueDays]);

  useEffect(() => {
    localStorage.setItem('lastInvoiceNumber', lastInvoiceNumber.toString());
  }, [lastInvoiceNumber]);

  useEffect(() => {
    localStorage.setItem('language', language);
    i18n.changeLanguage(language);
  }, [language, i18n]);

  const handleDueDaysChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value > 0) {
      setDefaultDueDays(value);
    }
  };

  const handleInvoiceNumberChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value >= 0) {
      setLastInvoiceNumber(value);
    }
  };

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/')} color="inherit" sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">{t('settings.title')}</Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            {t('settings.theme')}
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={theme.palette.mode === 'dark'}
                onChange={colorMode.toggleColorMode}
              />
            }
            label={t('theme.darkMode')}
          />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            {t('settings.invoiceSettings')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <TextField
              label={t('settings.defaultDueDays')}
              type="number"
              value={defaultDueDays}
              onChange={handleDueDaysChange}
              inputProps={{ min: 1 }}
              helperText={t('settings.defaultDueDaysHelp')}
              sx={{ width: 200 }}
            />
            <TextField
              label={t('settings.lastInvoiceNumber')}
              type="number"
              value={lastInvoiceNumber}
              onChange={handleInvoiceNumberChange}
              inputProps={{ min: 0 }}
              helperText={t('settings.lastInvoiceNumberHelp')}
              sx={{ width: 200 }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Language
          </Typography>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Language</InputLabel>
            <Select
              value={language}
              onChange={handleLanguageChange}
              label="Language"
            >
              <MenuItem value="en">English</MenuItem>
              <MenuItem value="nl">Nederlands</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Button
          variant="contained"
          onClick={() => navigate('/')}
          sx={{ backgroundColor: theme.palette.primary.main }}
        >
          {t('buttons.save')}
        </Button>
      </Paper>
    </Container>
  );
}

export default Settings;
