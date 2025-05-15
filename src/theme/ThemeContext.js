import React, {createContext, useEffect, useMemo, useState} from 'react';
import {createTheme, ThemeProvider} from '@mui/material';

export const ColorModeContext = createContext({
    toggleColorMode: () => {
    }
});

const getDesignTokens = (mode) => ({
    palette: {
        mode,
        ...(mode === 'light'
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
                custom: {
                    persons: '#607d8b',
                    products: '#78909c',
                    invoices: '#90a4ae',
                },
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
                custom: {
                    persons: '#455a64',
                    products: '#546e7a',
                    invoices: '#607d8b',
                },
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

export function ThemeContextProvider({children}) {
    const [mode, setMode] = useState(() => {
        const savedMode = localStorage.getItem('themeMode');
        return savedMode || 'dark'; // Set dark as default
    });

    useEffect(() => {
        localStorage.setItem('themeMode', mode);
    }, [mode]);

    const colorMode = useMemo(
        () => ({
            toggleColorMode: () => {
                setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
            },
        }),
        []
    );

    const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

    return (
        <ColorModeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>{children}</ThemeProvider>
        </ColorModeContext.Provider>
    );
}
