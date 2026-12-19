import React, { SubmitEvent, use, useRef, useState } from 'react';
import { Container, Grid, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import SpinnerButton from '../components/SpinnerButton.tsx';
import ErrorDialog from '../components/ErrorDialog.tsx';
import SnackbarInfo from '../components/SnackbarInfo.tsx';
import Selector from '../components/Selector.tsx';
import Currency, { getCurrencies } from '../model/Currency.ts';
import SettingsType from '../model/SettingsType.ts';
import DialogDef from '../model/DialogDef.ts';
import DecimalField from '../components/DecimalField.tsx';
import { ComponentType } from '../components/ComponentType.ts';
import DecimalNumber, { zero } from '../model/DecimalNumber.ts';
import SettingsContext from '../store/SettingsContext.tsx';
import PointerEventsCapturer from '../components/PointerEventsCapturer.tsx';
import Header from '../components/Header.tsx';
import OpaqueBox from '../components/OpaqueBox.tsx';
import CollapsibleTextField from '../components/CollapsibleTextField.tsx';

const Settings = () => {
  const { t } = useTranslation();

  const { settings, loading, loadError, updateFn, saveFn } = use(SettingsContext);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorDialog, setErrorDialog] = useState<DialogDef>({ open: false, messageKey: '' });
  const [snackbar, setSnackbar] = useState<DialogDef>({ open: false, messageKey: '' });
  const dueDaysRef = useRef<HTMLInputElement>(null);
  const [comment, setComment] = useState<string>('');
  const [commentExpanded, setCommentExpanded] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (updateFn) {
      updateFn(e.target.name as keyof SettingsType, e.target.value);
    }
  };

  const handleCurrencyChange = (name: string, currency: Currency) => {
    if (updateFn) {
      updateFn(name as keyof SettingsType, currency);
    }
  };

  const handleDecimalInputChange = (_type: ComponentType, name: string, value: DecimalNumber) => {
    if (updateFn) {
      updateFn(name as keyof SettingsType, value);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!saveFn) {
      return;
    }

    setSaving(true);
    const response = await saveFn(comment);
    setSaving(false);
    if (response.ok) {
      setComment('');
      setCommentExpanded(false);
      setSnackbar({ open: true, messageKey: 'settings.success.update' });
    } else {
      setErrorDialog({ open: true, messageKey: 'settings.error.update' });
    }
  };

  const closeErrorDialog = () => {
    setErrorDialog({ open: false, messageKey: '' });
  };

  const closeSuccessSnackbar = () => {
    setSnackbar({ open: false, messageKey: '' });
  };

  return (
    <Container maxWidth="md">
      <PointerEventsCapturer captureEvents={loadError} />
      <Header
        isLoading={loading}
        isError={loadError}
        titleKey="settings.title"
        errorKey={'common.error.server_unavailable'}
      />
      <OpaqueBox isOpaque={loadError}>
        <form onSubmit={handleSubmit}>
          <Grid sx={{ mx: 'auto' }}>
            <Grid container sx={{ gap: 2 }}>
              <Grid container sx={{ gap: 2 }}>
                <Grid size={{ xs: 20, sm: 20 }}>
                  <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
                    {t('settings.general_settings')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <DecimalField
                    name="defaultTaxPercentage"
                    labelKey={'settings.default_tax_percentage'}
                    helperText={t('settings.default_tax_percentage_help')}
                    required
                    value={settings?.defaultTaxPercentage || zero()}
                    maxLength={10}
                    onChange={handleDecimalInputChange}
                  />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <Selector
                    name="defaultCurrency"
                    current={settings?.defaultCurrency || Currency.NONE}
                    labelKey={'settings.default_currency'}
                    required
                    selectables={getCurrencies()}
                    onChange={handleCurrencyChange}
                  />
                </Grid>
              </Grid>
              <Grid container sx={{ gap: 2 }}>
                <Grid size={{ xs: 20, sm: 20 }}>
                  <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
                    {t('settings.invoice_settings')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <TextField
                    name={'defaultDueDays'}
                    label={t('settings.default_due_days')}
                    type="number"
                    value={settings?.defaultDueDays || 0}
                    onChange={handleChange}
                    slotProps={{
                      htmlInput: {
                        min: 0,
                      },
                    }}
                    helperText={t('settings.default_due_days_help')}
                    inputRef={dueDaysRef}
                  />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <TextField
                    name={'lastInvoiceNumber'}
                    label={t('settings.last_invoice_number')}
                    type="number"
                    value={settings?.lastInvoiceNumber || 0}
                    onChange={handleChange}
                    slotProps={{
                      htmlInput: {
                        min: 0,
                      },
                    }}
                    helperText={t('settings.last_invoice_number_help')}
                  />
                </Grid>
              </Grid>
              <Grid container>
                <Grid>
                  <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
                    {t('settings.email_settings')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 12 }}>
                  <TextField
                    fullWidth
                    name={'defaultEmailSubject'}
                    label={t('settings.default_email_subject')}
                    type="text"
                    value={settings?.defaultEmailSubject || ''}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 12 }} sx={{ mt: 2 }}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    name={'defaultEmailText'}
                    label={t('settings.default_email_text')}
                    type="text"
                    value={settings?.defaultEmailText || ''}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid size={{ xs: 12 }}>
                <CollapsibleTextField
                  value={comment}
                  onExpandCollapse={() => setCommentExpanded(!commentExpanded)}
                  onTextChanged={setComment}
                  expanded={commentExpanded}
                  label={t('settings.update_comment')}
                  rows={4}
                />
              </Grid>
            </Grid>

            <Grid sx={{ mt: 2 }}>
              <SpinnerButton label={t('buttons.save')} busy={saving} disabled={saving || loadError} />
            </Grid>
          </Grid>
        </form>
      </OpaqueBox>

      <ErrorDialog errorKey={errorDialog.messageKey} openDialog={errorDialog.open} onClose={closeErrorDialog} />
      <SnackbarInfo msgKey={snackbar.messageKey} openDialog={snackbar.open} onClose={closeSuccessSnackbar} />
    </Container>
  );
};

export default Settings;
