import React, {createContext, useEffect, useState} from "react";
import {API_BASE_URL} from "../components/Const";

const SettingsContext = createContext(null);

const toSettings = (json) => {
    return {
        id: json.id,
        defaultDueDays: json.default_due_days,
        lastInvoiceNumber: json.last_invoice_number,
        defaultCurrency: json.default_currency,
        defaultEmailSubject: json.default_email_subject,
        defaultEmailText: json.default_email_text,
    };
}

async function fetchSettings(setSettingsFn) {
    try {
        const res = await fetch(`${API_BASE_URL}/settings`);
        const data = await res.json();
        if (data) {
            setSettingsFn(toSettings(data));
        } else {
            console.error('Failed to fetch settings. Data was not as expected: ', data)
        }
    } catch (err) {
        console.error('Failed to fetch settings:', err);
    }
}

/**
 * A provider for settings
 * @param children child elements, i.e. the rest of the app
 * @returns {Element}
 */
function SettingsProvider({children}) {
    const initialSettings = {
        id: null,
        defaultDueDays: 30,
        lastInvoiceNumber: 0,
        defaultCurrency: 'NOK',
        defaultEmailSubject: null,
        defaultEmailText: null,
    }
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState(initialSettings);

    useEffect(() => {
        fetchSettings(setSettings).then(_ => setLoading(false));
    }, []);

    return (
        <SettingsContext.Provider value={{
            settings, loading, updateSettings: (update) => {
                setSettings(update)
            }
        }}>
            {children}
        </SettingsContext.Provider>
    );
}

export {SettingsContext, SettingsProvider}
