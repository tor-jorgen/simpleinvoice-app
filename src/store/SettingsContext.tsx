import React, { createContext, ReactNode, useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../api/settings/settings.ts';
import SettingsType from '../model/SettingsType.ts';
import Currency from '../model/Currency.ts';
import { zero } from '../model/DecimalNumber.ts';
import { handleReplace, handleUpdate } from '../utils/stateUtils.ts';
import { ApiResult } from '../api/api.ts';

interface SettingsContextType {
  settings: SettingsType | null;
  loading: boolean;
  loadError: boolean;
  updateFn: (<K extends keyof SettingsType>(name: K, value: SettingsType[K]) => void) | null;
  saveFn: ((message?: string) => Promise<ApiResult<SettingsType>>) | null;
}

const InitialSettingsContext: SettingsContextType = {
  settings: null,
  loading: false,
  loadError: false,
  updateFn: null,
  saveFn: null,
};

const SettingsContext = createContext(InitialSettingsContext);

interface SettingsProviderProps {
  children?: ReactNode;
}

const initialSettings: SettingsType = {
  id: '',
  defaultDueDays: 0,
  lastInvoiceNumber: 0,
  defaultTaxPercentage: zero(),
  defaultCurrency: Currency.NONE,
  defaultEmailSubject: '',
  defaultEmailText: '',
};

/**
 * A provider for settings
 * @param children child elements, i.e. the rest of the app
 */
const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [settings, setSettings] = useState<SettingsType>(initialSettings);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      const response = await getSettings();
      setLoading(false);
      if (response.ok) {
        handleReplace(setSettings, response.item);
        clearInterval(intervalId);
        setLoadError(false);
      } else {
        setLoadError(true);
      }
    };

    fetchSettings().then();
    const intervalId = setInterval(fetchSettings, 5000);

    // Cleanup function
    return () => clearInterval(intervalId);
  }, []);

  const update = <K extends keyof SettingsType>(name: K, value: SettingsType[K]) => {
    handleUpdate(setSettings, name, value);
  };

  const save = async (message?: string) => {
    const response = await updateSettings(settings, message);
    if (response.ok) {
      handleReplace(setSettings, response.item);
    }
    return response;
  };

  return (
    <SettingsContext
      value={{
        settings,
        loading,
        loadError,
        updateFn: update,
        saveFn: save,
      }}
    >
      {children}
    </SettingsContext>
  );
};

export default SettingsContext;
export { SettingsProvider };
