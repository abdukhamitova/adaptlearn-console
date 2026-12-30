export {
  default as settingsReducer, SETTINGS_KEY, selectSettings, selectTheme,
  themeChanged, simulateApiErrorsToggled, notificationsToggled, settingsReset,
} from './model/settingsSlice';
export { default as SettingsPage } from './containers/SettingsPage';
