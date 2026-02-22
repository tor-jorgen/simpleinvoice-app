import { ApiResult, getItems, upsertItem } from '../api.ts';
import SettingsType from '../../model/SettingsType.ts';
import { fromSettings, toSettings } from './SettingsJson.ts';

const getSettings = async (): Promise<ApiResult<SettingsType>> => {
  return getItems('settings', 'settings', null, toSettings, false, [], false);
};

const updateSettings = async (settings: SettingsType): Promise<ApiResult<SettingsType>> => {
  return upsertItem('settings', 'settings', settings, fromSettings, toSettings, settings.id);
};

export { updateSettings, getSettings };
