import React, {useEffect, useRef, useState} from 'react';
import {
    Box,
    Container,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    TextField,
    Typography,
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {API_BASE_URL} from "./Const";
import {focusItem} from "../utils/domUtil";
import SpinnerButton from "./SpinnerButton";

const initialState = {
    id: '',
    default_due_days: 30,
    last_invoice_number: 0,
    default_currency: 'NOK',
    default_email_subject: '',
    default_email_text: null,
};

const Settings = () => {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const [settings, setSettings] = useState(initialState);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const dueDaysRef = useRef(null);
    useEffect(() => {
        focusItem(dueDaysRef);
    }, []);

    useEffect(() => {
        async function fetchSettings() {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE_URL}/settings`);
                const data = await res.json();
                if (data && data.settings) {
                    setSettings(data.settings);
                } else if (data && typeof data === 'object' && 'id' in data && 'default_due_days' in data) {
                    setSettings(data);
                } else {
                    setSettings(initialState);
                }
            } catch (err) {
                console.error('Failed to fetch settings:', err);
                setSettings(initialState);
            }
            setLoading(false);
        }

        fetchSettings();
    }, []);

    const handleChange = (field) => (e) => {
        setSettings((prev) => ({...prev, [field]: e.target.value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await fetch(`${API_BASE_URL}/settings/${settings.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-SIMPLEINVOICE-CSRF-TOKEN': process.env.REACT_APP_CSRF_TOKEN,
                },
                body: JSON.stringify({
                    default_due_days: parseInt(settings.default_due_days, 10),
                    last_invoice_number: parseInt(settings.last_invoice_number, 10),
                    default_currency: settings.default_currency,
                    default_email_subject: settings.default_email_subject,
                    default_email_text: settings.default_email_text,
                }),
            });
        } catch (err) {
            // handle error
        }
        setSaving(false);
    };

    const isServerSettings = settings.id !== '';

    if (loading) return <Typography>{t('settings.loading', 'Loading...')}</Typography>;

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            <Box sx={{maxWidth: 800, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('settings.title', 'Settings')}</Typography>
                    {!isServerSettings && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('server_unavailable', 'Server unavailable. Please try again later.')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Box>
                <form onSubmit={handleSubmit}>
                    <Grid sx={{mx: 'auto'}}>
                        <Paper sx={{p: 4, maxWidth: 800, mx: 'auto', mt: 2}}>
                            <input type="hidden" value={settings.id}/>
                            <Typography variant="h5" gutterBottom sx={{mb: 4}}>
                                {t('settings.invoice_settings')}
                            </Typography>
                            <Grid container gap={2}>
                                <Grid>
                                    <TextField
                                        label={t('settings.default_due_days', 'Default Due Days')}
                                        type="number"
                                        value={settings.default_due_days}
                                        onChange={handleChange('default_due_days')}
                                        inputProps={{min: 1}}
                                        helperText={t('settings.default_due_days_help')}
                                        sx={{width: 200}}
                                        disabled={!isServerSettings}
                                        inputRef={dueDaysRef}
                                    />
                                </Grid>
                                <Grid>
                                    <TextField
                                        label={t('settings.last_invoice_number')}
                                        type="number"
                                        value={settings.last_invoice_number}
                                        onChange={handleChange('last_invoice_number')}
                                        inputProps={{min: 0}}
                                        helperText={t('settings.last_invoice_number_help')}
                                        sx={{width: 200}}
                                        disabled={!isServerSettings}
                                    />
                                </Grid>
                                <Grid>
                                    <FormControl sx={{minWidth: 200}} disabled={!isServerSettings}>
                                        <InputLabel>{t('settings.default_currency', 'Default Currency')}</InputLabel>
                                        <Select
                                            value={settings.default_currency}
                                            onChange={handleChange('default_currency')}
                                            label={t('settings.default_currency')}
                                            disabled={!isServerSettings}
                                        >
                                            <MenuItem value="NOK">NOK</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                                    {t('settings.email_settings')}
                                </Typography>
                                <Grid size={{xs: 12, sm: 12}}>
                                    <TextField
                                        fullWidth
                                        name={'default_email_subject'}
                                        label={t('settings.default_email_subject')}
                                        type="text"
                                        value={settings.default_email_subject}
                                        onChange={handleChange('default_email_subject')}
                                        disabled={!isServerSettings}
                                    />
                                </Grid>
                                <Grid size={{xs: 12, sm: 12}} mt={2}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        minRows={4}
                                        name={'default_email_text'}
                                        label={t('settings.default_email_text')}
                                        type="text"
                                        value={settings.default_email_text}
                                        onChange={handleChange('default_email_text')}
                                        disabled={!isServerSettings}
                                    />
                                </Grid>
                            </Grid>
                            <Grid mt={2}>
                                <SpinnerButton name={t('buttons.save')} busy={saving}
                                               disabled={saving || !isServerSettings}/>
                            </Grid>
                        </Paper>
                    </Grid>
                </form>
            </Box>
        </Container>
    );
}

export default Settings;
