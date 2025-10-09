import React, {useContext, useEffect, useRef, useState} from 'react';
import {Alert, Box, CircularProgress, Container, Grid, Paper, Snackbar, TextField, Typography,} from '@mui/material';
import {useTranslation} from 'react-i18next';
import {focusItem} from "../utils/domUtil";
import SpinnerButton from "../components/SpinnerButton";
import getSettings, {updateSettings} from "../api/settings";
import ErrorDialog from "../components/ErrorDialog";
import Selector from "../components/Selector";
import {getCurrencies} from "../model/Currency";

const initialFormState = {
    id: '',
    defaultDueDays: 0,
    lastInvoiceNumber: 0,
    defaultCurrency: '',
    defaultEmailSubject: '',
    defaultEmailText: '',
};

const Settings = () => {
    const {t} = useTranslation();
    const [settings, setSettings] = useState(initialFormState);
    const [loadError, setLoadError] = useState(false);
    const [errorDialog, setErrorDialog] = useState({open: false, messageKey: ''});
    const [saving, setSaving] = useState(false);
    const [successSnackbar, setSuccessSnackbar] = useState({open: false, messageKey: ''});
    const dueDaysRef = useRef(null);

    useEffect(() => {
        getSettings().then(result => {
            result.ok ? setSettings(result.item) : setLoadError(true);
        })
        focusItem(dueDaysRef);
    }, []);

    const handleChange = (e) => {
        setSettings((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
        const response = await updateSettings(settings);
            if (response.ok) {
                setSuccessSnackbar({open: true, messageKey: 'settings.success.update'});
            } else {
                setErrorDialog({open: true, messageKey: 'settings.error.update'});
            }
        } catch (err) {
            setErrorDialog({open: true, messageKey: 'settings.error.update'});
        } finally {
            setSaving(false);
        }
    };

    const closeErrorDialog = () => {
        setErrorDialog({open: false, messageKey: ''});
    };

    const closeSuccessSnackbar = () => {
        setSuccessSnackbar({open: false, messageKey: ''});
    };

    return (
        <Container maxWidth="md" sx={{mt: 2}}>
            <Box sx={{mx: 'auto', mt: 2, mb: 2}}>
                <Paper sx={{p: 3}}>
                    <Typography variant="h4" gutterBottom>{t('settings.title')}</Typography>
                    {!settings.id && (
                        <CircularProgress
                            size={48}
                            sx={{
                                color: 'primary.main',
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                            }}
                        />
                    )}
                    {loadError && (
                        <Typography color="error" sx={{mb: 0}}>
                            {t('common.error.server_unavailable')}
                        </Typography>
                    )}
                </Paper>
            </Box>

            <Box>
                <form onSubmit={handleSubmit}>
                    <Grid sx={{mx: 'auto'}}>
                        <Paper sx={{p: 4, mx: 'auto', mt: 2}}>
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
                                        disabled={loadError}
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
                                        disabled={loadError}
                                    />
                                </Grid>
                                <Grid size={{xs: 4, sm: 2}}>
                                    <Selector
                                        name="defaultCurrency"
                                        current={settings.defaultCurrency}
                                        labelKey={'settings.default_currency'}
                                        required
                                        disabled={loadError}
                                        selectables={getCurrencies()}
                                        onChange={handleChange}
                                    />
                                </Grid>
                                <Grid container>
                                    <Grid>
                                        <Typography variant="h5" gutterBottom sx={{mb: 2}}>
                                            {t('settings.email_settings')}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{xs: 12, sm: 12}}>
                                        <TextField
                                            fullWidth
                                            name={'defaultEmailSubject'}
                                            label={t('settings.default_email_subject')}
                                            type="text"
                                            value={settings.defaultEmailSubject}
                                            onChange={handleChange}
                                            disabled={loadError}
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
                                            disabled={loadError}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid mt={2}>
                                <SpinnerButton name={t('buttons.save')} busy={saving}
                                               disabled={saving || loadError}/>
                            </Grid>
                        </Paper>
                    </Grid>
                </form>
            </Box>

            <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog}/>

            <Snackbar
                open={successSnackbar.open}
                autoHideDuration={4000}
                onClose={closeSuccessSnackbar}
                anchorOrigin={{vertical: 'absolute', horizontal: 'center'}}
            >
                <Alert onClose={closeSuccessSnackbar} severity="success" sx={{width: '100%'}}>
                    {t(successSnackbar.messageKey)}
                </Alert>
            </Snackbar>

        </Container>
    );
}

export default Settings;
