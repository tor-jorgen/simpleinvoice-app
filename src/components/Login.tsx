import React, { useState } from 'react';
import { Alert, Box, Button, IconButton, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GoogleIcon from '@mui/icons-material/Google';
import { useTranslation } from 'react-i18next';

interface LoginProvider {
  name: string;
  url: string;
}

const PROVIDERS: LoginProvider[] = [
  { name: 'Google', url: 'http://localhost:8080/logingoogle' },
  // You can add more providers here if backend supports
];

interface LoginProps {
  _onLogin: () => void;
}

export default function Login({ _onLogin }: Readonly<LoginProps>) {
  const { t } = useTranslation();
  const [error, setError] = useState('');

  const handleLogin = async (provider: LoginProvider) => {
    setError('');
    try {
      // Try to open the provider URL to check server availability
      const _res = await fetch(provider.url, { method: 'HEAD', mode: 'no-cors' });
      // Always open the login window (the fetch won't error on no-cors, but server down will throw)
      // window.location.href = provider.url;
    } catch (error) {
      console.error('Failed to connect to authentication server:', error);
      setError(t('login.error', 'Unable to connect to authentication server. Please try again later.'));
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Paper sx={{ p: 4, maxWidth: 400, mx: 'auto', mt: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={() => globalThis.history.back()} color="inherit" sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" gutterBottom>
            {t('login.title', 'Login')}
          </Typography>
        </Box>
        <Typography variant="h5" gutterBottom>
          {t('login.sign_in_with', 'Sign in with')}
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {t('login.error', error)}
          </Alert>
        )}
        {PROVIDERS.map((provider) => (
          <Button
            key={provider.name}
            variant="contained"
            color="primary"
            fullWidth
            sx={{ my: 2 }}
            onClick={() => handleLogin(provider)}
            data-testid={`login-${provider.name.toLowerCase()}`}
            startIcon={provider.name === 'Google' ? <GoogleIcon /> : null}
          >
            {t(`login.provider.${provider.name.toLowerCase()}`, provider.name)}
          </Button>
        ))}
      </Paper>
    </Box>
  );
}
