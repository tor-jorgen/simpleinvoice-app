import React, { ChangeEvent, useContext, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Switch,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ColorModeContext from '../store/ThemeContext.tsx';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { getLanguage, supportedLocales } from '../utils/localUtils.ts';

const DARK = 'dark';
const LIGHT = 'light';

function UserSettings() {
  const navigate = useNavigate();
  const colorMode = useContext(ColorModeContext);
  const theme = useTheme();
  const { t, i18n } = useTranslation();

  const [darkMode, setDarkMode] = useState(() => {
    return (localStorage.getItem('themeMode') || DARK) === DARK;
  });
  const [language, setLanguage] = useState(() => {
    return getLanguage();
  });

  const handleDarkModeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    const desiredMode = checked ? DARK : LIGHT;
    if ((theme.palette.mode === DARK && !checked) || (theme.palette.mode === LIGHT && checked)) {
      colorMode.toggleColorMode();
    }
    localStorage.setItem('themeMode', desiredMode);
    setDarkMode(checked);
  };

  useEffect(() => {
    localStorage.setItem('language', language);
    i18n.changeLanguage(language).then();
  }, [language, i18n]);

  const handleLanguageChange = (e: SelectChangeEvent) => {
    setLanguage(e.target.value);
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 2, mb: 2 }}>
        <Paper>
          <Typography variant="h4" gutterBottom>
            {t('user_settings.title', 'User Settings')}
          </Typography>
        </Paper>
      </Box>
      <Box>
        <Paper>
          <Grid container spacing={2}>
            <Grid sx={{ mb: 2, width: '100%' }}>
              <Typography variant="h6" gutterBottom>
                {t('user_settings.theme', 'Theme')}
              </Typography>
              <FormControlLabel
                control={<Switch checked={darkMode} onChange={handleDarkModeChange} />}
                label={t('user_settings.dark_mode', 'Dark Mode')}
              />
            </Grid>
            <Grid sx={{ mb: 2, width: '100%' }}>
              <Typography variant="h6" gutterBottom>
                {t('user_settings.language', 'Language')}
              </Typography>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>{t('user_settings.language', 'Language')}</InputLabel>
                <Select
                  value={language}
                  onChange={handleLanguageChange}
                  label={t('user_settings.language', 'Language')}
                >
                  {supportedLocales.map((locale) => (
                    <MenuItem key={locale.languageCode} value={locale.languageCode}>
                      {t(locale.labelKey)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid>
              <Button variant="contained" onClick={() => navigate('/')} sx={{ backgroundColor: 'primary.main' }}>
                {t('user_settings.save', 'Save')}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </Container>
  );
}

export default UserSettings;
