import React, { createContext, ReactNode, useEffect, useMemo, useState } from 'react';
import { createTheme, PaletteMode, ThemeOptions, ThemeProvider } from '@mui/material';

const ColorModeContext = createContext({
  toggleColorMode: () => {},
});

const LIGHT: PaletteMode = 'light';
const DARK: PaletteMode = 'dark';

const getDesignTokens = (mode: PaletteMode): ThemeOptions => ({
  palette: {
    mode,
    ...(mode === LIGHT
      ? {
          primary: {
            main: '#546e7a',
          },
          secondary: {
            main: '#78909c',
          },
          background: {
            default: '#f5f5f5',
            paper: '#ffffff',
          },
          // custom: {
          //   persons: '#607d8b',
          //   products: '#78909c',
          //   invoices: '#90a4ae',
          // },
        }
      : {
          primary: {
            main: '#90a4ae',
          },
          secondary: {
            main: '#78909c',
          },
          background: {
            default: '#121212',
            paper: '#1e1e1e',
          },
          // custom: {
          //   persons: '#455a64',
          //   products: '#546e7a',
          //   invoices: '#607d8b',
          // },
        }),
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          padding: '24px', // Default padding for all Paper components
        },
      },
    },
  },
});

interface ThemeContextProviderProps {
  children?: ReactNode;
}

const ThemeContextProvider = ({ children }: ThemeContextProviderProps) => {
  const [mode, setMode] = useState(() => {
    const savedMode: PaletteMode = localStorage.getItem('themeMode') as PaletteMode;
    return savedMode || DARK; // Set dark as default
  });

  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === LIGHT ? DARK : LIGHT));
      },
    }),
    [],
  );

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  return (
    <ColorModeContext value={colorMode}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ColorModeContext>
  );
};

export default ColorModeContext;
export { ThemeContextProvider };
