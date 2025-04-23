import React, { useState, useEffect, useContext } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Button
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ColorModeContext } from '../theme/ThemeContext';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

function UserSettings() {
  const navigate = useNavigate();
  const colorMode = useContext(ColorModeContext);
  const theme = useTheme();
  const { t, i18n } = useTranslation();

  // Reflect actual theme mode from context
  const [darkMode, setDarkMode] = useState(() => {
    return (localStorage.getItem('themeMode') || 'dark') === 'dark';
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  // Sync darkMode state with context mode
  useEffect(() => {
    const currentMode = localStorage.getItem('themeMode') || 'dark';
    setDarkMode(currentMode === 'dark');
  }, [theme.palette.mode]);

  const handleDarkModeChange = (e) => {
    const checked = e.target.checked;
    const desiredMode = checked ? 'dark' : 'light';
    if ((theme.palette.mode === 'dark' && !checked) || (theme.palette.mode === 'light' && checked)) {
      colorMode.toggleColorMode();
    }
    localStorage.setItem('themeMode', desiredMode);
    setDarkMode(checked);
  };

  useEffect(() => {
    localStorage.setItem('language', language);
    i18n.changeLanguage(language);
  }, [language, i18n]);

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto', mt: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={() => navigate('/')} color="inherit" sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" gutterBottom>User Settings</Typography>
        </Box>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            {t('settings.theme')}
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={darkMode}
                onChange={handleDarkModeChange}
              />
            }
            label={t('theme.darkMode')}
          />
        </Box>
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
        <Button variant="contained" onClick={() => navigate('/')} sx={{ backgroundColor: 'primary.main' }}>
          Save
        </Button>
      </Paper>
    </Container>
  );
}

export default UserSettings;
