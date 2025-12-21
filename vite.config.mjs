import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import eslint from 'vite-plugin-eslint';

export default defineConfig(() => ({
  base: '/',
  plugins: [react(), eslint],
  esbuild: {
    // Drop console in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
  },
  build: {
    sourcemap: true,
  },
  server: {
    hmr: {
      // Disable HMR source maps
      overlay: false,
    },
  },
}));
