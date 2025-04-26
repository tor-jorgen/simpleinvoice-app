import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

function Settings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    id: '',
    default_due_days: 30,
    last_invoice_number: 0,
    default_currency: 'NOK',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // --- FOCUS MANAGEMENT FOR DEFAULT DUE DAYS ---
  const dueDaysRef = useRef(null);
  useEffect(() => {
    // Wait for loading to complete and dueDaysRef to be set
    if (!loading && dueDaysRef.current) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          dueDaysRef.current.focus();
          try {
            if (dueDaysRef.current.value.length === 0) {
              dueDaysRef.current.setSelectionRange(0, 0);
            } else {
              dueDaysRef.current.setSelectionRange(dueDaysRef.current.value.length, dueDaysRef.current.value.length);
            }
          } catch {}
        });
      });
    }
  }, [loading]); // Focus after loading completes

  useEffect(() => {
    async function fetchSettings() {
      setLoading(true);
      try {
        console.log('Fetching settings from', `${API_BASE_URL}/settings`);
        const res = await fetch(`${API_BASE_URL}/settings`);
        const data = await res.json();
        console.log('Settings fetch response:', data);
        if (data && data.settings) {
          setSettings(data.settings);
        } else if (data && typeof data === 'object' && 'id' in data && 'default_due_days' in data) {
          setSettings(data);
        } else {
          setSettings({
            id: '',
            default_due_days: 30,
            last_invoice_number: 0,
            default_currency: 'NOK',
          });
        }
      } catch (err) {
        console.error('Failed to fetch settings:', err);
        setSettings({
          id: '',
          default_due_days: 30,
          last_invoice_number: 0,
          default_currency: 'NOK',
        });
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const handleChange = (field) => (e) => {
    setSettings((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async () => {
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
        }),
      });
      navigate('/');
    } catch (err) {
      // handle error
    }
    setSaving(false);
  };

  const isServerSettings = settings.id !== '';

  if (loading) return <Typography>{t('settings.loading', 'Loading...')}</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4, mb: 2 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom>{t('settings.title', 'Settings')}</Typography>
          {!isServerSettings && (
              <Typography color="error" sx={{ mb: 0 }}>
                {t('server_unavailable', 'Server unavailable. Please try again later.')}
              </Typography>
          )}
        </Paper>
      </Box>

      <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto', mt: 2 }}>
        {/* Hidden ID field */}
        <input type="hidden" value={settings.id} />
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
            {t('settings.invoice_settings', 'Invoice Settings')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <TextField
              label={t('settings.default_due_days', 'Default Due Days')}
              type="number"
              value={settings.default_due_days}
              onChange={handleChange('default_due_days')}
              inputProps={{ min: 1 }}
              helperText={t('settings.default_due_days_help', 'Number of days until invoice is due')}
              sx={{ width: 200 }}
              disabled={!isServerSettings}
              inputRef={dueDaysRef}
            />
            <TextField
              label={t('settings.last_invoice_number', 'Last Invoice Number')}
              type="number"
              value={settings.last_invoice_number}
              onChange={handleChange('last_invoice_number')}
              inputProps={{ min: 0 }}
              helperText={t('settings.last_invoice_number_help', 'Last used invoice number')}
              sx={{ width: 200 }}
              disabled={!isServerSettings}
            />
            <FormControl sx={{ minWidth: 200 }} disabled={!isServerSettings}>
              <InputLabel>{t('settings.default_currency', 'Default Currency')}</InputLabel>
              <Select
                value={settings.default_currency}
                onChange={handleChange('default_currency')}
                label={t('settings.default_currency', 'Default Currency')}
                disabled={!isServerSettings}
              >
                <MenuItem value="NOK">NOK</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{ backgroundColor: 'primary.main' }}
          disabled={saving || !isServerSettings}
        >
          {t('settings.save', 'Save')}
        </Button>
      </Paper>
    </Container>
  );
}

export default Settings;
