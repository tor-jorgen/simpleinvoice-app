import { ApiResult, getItems, upsertItem } from '../api.ts';
import SettingsType from '../../model/SettingsType.ts';
import { fromSettings, toSettings } from './SettingsJson.ts';

const getSettings = async (): Promise<ApiResult<SettingsType>> => {
  return getItems('settings', 'settings', null, toSettings, false, [], false);
};

/**
 * Update setting
 *
 * @param settings the settings to update
 * @param message a message describing the update (optional)
 */
const updateSettings = async (
  settings: SettingsType,
  message: string | null = null,
): Promise<ApiResult<SettingsType>> => {
  return upsertItem('settings', 'settings', settings, fromSettings, toSettings, settings.id, message);
};

export { updateSettings, getSettings };
