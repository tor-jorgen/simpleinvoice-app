import React, {useContext, useEffect, useRef, useState} from 'react';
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
import {useTranslation} from 'react-i18next';
import {focusItem} from "../utils/domUtil";
import SpinnerButton from "../components/SpinnerButton";
import {SettingsContext} from "../settings/SettingsContext";
import {updateSettings} from "../api/settings";
import ErrorDialog from "../components/ErrorDialog";

const Settings = () => {
    const {t} = useTranslation();
    const {settings: initialSettings, loading, setSettingsFn} = useContext(SettingsContext)
    const [settings, setSettings] = useState(initialSettings);
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: ''});
    const [saving, setSaving] = useState(false);
    const dueDaysRef = useRef(null);

    useEffect(() => {
        focusItem(dueDaysRef);
    }, []);

    const handleChange = (e) => {
        setSettings((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const response = await updateSettings(settings);
        if (response.ok) {
            setSettingsFn(settings); // Update SettingsContext
        } else {
            setErrorDialog({open: true, message: 'settings.error.update'});
            console.error('Could not update settings context: ', e);
        }
        setSaving(false);
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, message: ''});
    };

    const isServerSettings = settings.id !== '';

    if (loading) return <Typography>{t('settings.loading')}</Typography>;

    return (
        <Container maxWidth="md" sx={{mt: 4, mb: 4}}>
            <Box sx={{maxWidth: 800, mx: 'auto', mt: 4, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('settings.title')}</Typography>
                    {!isServerSettings && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.error.server_unavailable')}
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
                                        name={'defaultDueDays'}
                                        label={t('settings.default_due_days')}
                                        type="number"
                                        value={settings.defaultDueDays}
                                        onChange={handleChange}
                                        inputProps={{min: 1}}
                                        helperText={t('settings.default_due_days_help')}
                                        sx={{width: 200}}
                                        disabled={!isServerSettings}
                                        inputRef={dueDaysRef}
                                    />
                                </Grid>
                                <Grid>
                                    <TextField
                                        name={'lastInvoiceNumber'}
                                        label={t('settings.last_invoice_number')}
                                        type="number"
                                        value={settings.lastInvoiceNumber}
                                        onChange={handleChange}
                                        inputProps={{min: 0}}
                                        helperText={t('settings.last_invoice_number_help')}
                                        sx={{width: 200}}
                                        disabled={!isServerSettings}
                                    />
                                </Grid>
                                <Grid>
                                    <FormControl sx={{minWidth: 200}} disabled={!isServerSettings}>
                                        <InputLabel>{t('settings.default_currency')}</InputLabel>
                                        <Select
                                            name={'defaultCurrency'}
                                            value={settings.defaultCurrency}
                                            onChange={handleChange}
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
                                        name={'defaultEmailSubject'}
                                        label={t('settings.default_email_subject')}
                                        type="text"
                                        value={settings.defaultEmailSubject}
                                        onChange={handleChange}
                                        disabled={!isServerSettings}
                                    />
                                </Grid>
                                <Grid size={{xs: 12, sm: 12}} mt={2}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        minRows={4}
                                        name={'defaultEmailText'}
                                        label={t('settings.default_email_text')}
                                        type="text"
                                        value={settings.defaultEmailText}
                                        onChange={handleChange}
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

            <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog}/>

        </Container>
    );
}

export default Settings;
