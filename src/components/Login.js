import React, { useState } from 'react';
import { Button, Box, Typography, Paper, Alert } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';

const PROVIDERS = [
  { name: 'Google', url: 'http://localhost:8080/logingoogle' },
  // You can add more providers here if backend supports
];

export default function Login({ onLogin }) {
  const [error, setError] = useState("");

  const handleLogin = async (provider) => {
    setError("");
    try {
      // Try to open the provider URL to check server availability
      const res = await fetch(provider.url, { method: 'HEAD', mode: 'no-cors' });
      // Always open the login window (the fetch won't error on no-cors, but server down will throw)
      window.location.href = provider.url;
    } catch (err) {
      setError('Unable to connect to authentication server. Please try again later.');
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <Paper elevation={3} sx={{ p: 4, minWidth: 320 }}>
        <Typography variant="h5" gutterBottom>Sign in with</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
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
            {provider.name}
          </Button>
        ))}
      </Paper>
    </Box>
  );
}
