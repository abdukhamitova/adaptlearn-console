import { createSlice } from '@reduxjs/toolkit';
import { loadJSON } from '../../../shared/lib/storage';

export const SETTINGS_KEY = 'adaptlearn.settings';

const defaults = { theme: 'light', notificationsEnabled: true, simulateApiErrors: false };

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { ...defaults, ...loadJSON(SETTINGS_KEY, {}) },
  reducers: {
    themeChanged(state, { payload }) { state.theme = payload; },
    notificationsToggled(state) { state.notificationsEnabled = !state.notificationsEnabled; },
    simulateApiErrorsToggled(state) { state.simulateApiErrors = !state.simulateApiErrors; },
    settingsReset() { return defaults; },
  },
});

export const { themeChanged, notificationsToggled, simulateApiErrorsToggled, settingsReset } = settingsSlice.actions;
export default settingsSlice.reducer;
export const selectSettings = (s) => s.settings;
export const selectTheme = (s) => s.settings.theme;
