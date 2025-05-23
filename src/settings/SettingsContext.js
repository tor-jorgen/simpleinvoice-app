import React, {createContext, useEffect, useState} from "react";
import {API_BASE_URL} from "../components/Const";

export const SettingsContext = createContext(null);

const initialSettings = {
    id: null,
    defaultDueDays: 30,
    lastInvoiceNumber: 0,
    defaultCurrency: 'NOK',
}

const toSettings = (json) => {
    return {
        id: json.id,
        defaultDueDays: json.default_due_days,
        lastInvoiceNumber: json.last_invoice_number,
        defaultCurrency: json.default_currency,
    };
}

/**
 * A provider for settings
 * @param children child elements, i.e. the rest of the app
 * @returns {Element}
 */
export function SettingsProvider({children}) {
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState(initialSettings);

    useEffect(() => {
        async function fetchSettings() {
            try {
                const res = await fetch(`${API_BASE_URL}/settings`);
                const data = await res.json();
                if (data) {
                    setSettings(toSettings(data));
                } else {
                    console.error('Failed to fetch settings. Data was not as expected: ', data)
                }
            } catch (err) {
                console.error('Failed to fetch settings:', err);
            } finally {
                setLoading(false)
            }
        }

        fetchSettings();
    }, []);

    return (
        <SettingsContext.Provider value={{settings, loading}}>
            {children}
        </SettingsContext.Provider>
    );
}
