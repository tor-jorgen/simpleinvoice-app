import React, {createContext, useEffect, useState} from "react";
import getSettings from "../api/settings";

const SettingsContext = createContext(null);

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
        getSettings().then(result => {
            setLoading(false);
            if (result.ok) {
                setSettings(result.settings)
            } else {
                // TODO: What to do?
            }
        });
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
