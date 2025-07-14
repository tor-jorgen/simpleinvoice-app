import React, {useContext, useEffect, useState} from 'react';
import {
    Box,
    Button,
    Container,
    FormControl,
    FormControlLabel,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Switch,
    Typography
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {ColorModeContext} from '../theme/ThemeContext';
import {useTheme} from '@mui/material/styles';
import {useTranslation} from 'react-i18next';
import {getLanguage, supportedLocales} from "../utils/localUtils";

function UserSettings() {
    const navigate = useNavigate();
    const colorMode = useContext(ColorModeContext);
    const theme = useTheme();
    const {t, i18n} = useTranslation();

    // Reflect actual theme mode from context
    const [darkMode, setDarkMode] = useState(() => {
        return (localStorage.getItem('themeMode') || 'dark') === 'dark';
    });
    const [language, setLanguage] = useState(() => {
        return getLanguage();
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
            {/* Header and error message are always fully enabled */}
            <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 4, mb: 2}}>
                <Box sx={{display: 'flex', alignItems: 'center', mb: 2}}>
                    <Typography variant="h4" gutterBottom>{t('user_settings.title', 'User Settings')}</Typography>
                </Box>
            </Paper>
            <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 2, mb: 2}}>
                <Box sx={{mb: 4}}>
                    <Typography variant="h6" gutterBottom>
                        {t('user_settings.theme', 'Theme')}
                    </Typography>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={darkMode}
                                onChange={handleDarkModeChange}
                            />
                        }
                        label={t('user_settings.dark_mode', 'Dark Mode')}
                    />
                </Box>
                <Box sx={{mb: 4}}>
                    <Typography variant="h6" gutterBottom>
                        {t('user_settings.language', 'Language')}
                    </Typography>
                    <FormControl sx={{minWidth: 200}}>
                        <InputLabel>{t('user_settings.language', 'Language')}</InputLabel>
                        <Select
                            value={language}
                            onChange={handleLanguageChange}
                            label={t('user_settings.language', 'Language')}
                        >
                            {supportedLocales.map(locale =>
                                <MenuItem value={locale.languageCode}>{t(locale.labelKey)}</MenuItem>
                            )}
                        </Select>
                    </FormControl>
                </Box>
                <Button variant="contained" onClick={() => navigate('/')} sx={{backgroundColor: 'primary.main'}}>
                    {t('user_settings.save', 'Save')}
                </Button>
            </Paper>
        </Container>
    );
}

export default UserSettings;
