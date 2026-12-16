import { createListenerMiddleware, isAnyOf, isRejected } from '@reduxjs/toolkit';
import { login, logout, SESSION_KEY } from '../features/auth';
import { changeStatus, createUnit } from '../features/content';
import { saveRules } from '../features/adaptation';
import { notificationAdded } from '../features/notifications';
import {
  SETTINGS_KEY, themeChanged, simulateApiErrorsToggled, notificationsToggled, settingsReset,
} from '../features/settings';
import { setAuthToken, setSimulateErrors } from '../shared/api/httpClient';
import { removeKey, saveJSON } from '../shared/lib/storage';

/**
 * Cross-feature communication lives HERE, not inside features.
 * Features only emit their own actions; the app layer decides who reacts.
 * Adding or removing a reaction never requires editing a feature.
 */
export const listenerMiddleware = createListenerMiddleware();
const on = listenerMiddleware.startListening;

const notify = (api, payload) => {
  if (api.getState().settings.notificationsEnabled) api.dispatch(notificationAdded(payload));
};

/** Sync the transport layer with state restored from localStorage. */
export function initSideEffects(state) {
  setAuthToken(state.auth.token);
  setSimulateErrors(state.settings.simulateApiErrors);
}

// --- session -------------------------------------------------------------
on({
  actionCreator: login.fulfilled,
  effect: ({ payload }) => {
    setAuthToken(payload.token);
    saveJSON(SESSION_KEY, payload);
  },
});
on({
  actionCreator: logout,
  effect: () => {
    setAuthToken(null);
    removeKey(SESSION_KEY);
  },
});

// --- settings -> persistence + transport ---------------------------------
on({
  matcher: isAnyOf(themeChanged, simulateApiErrorsToggled, notificationsToggled, settingsReset),
  effect: (_, api) => {
    const { settings } = api.getState();
    saveJSON(SETTINGS_KEY, settings);
    setSimulateErrors(settings.simulateApiErrors);
  },
});

// --- content -> notifications --------------------------------------------
on({
  actionCreator: changeStatus.fulfilled,
  effect: ({ payload }, api) => {
    if (payload.status === 'published') {
      notify(api, { type: 'success', source: 'content', text: `“${payload.title}” is now available in the mobile app` });
    } else {
      notify(api, { type: 'info', source: 'content', text: `“${payload.title}” moved to ${payload.status}` });
    }
  },
});
on({
  actionCreator: createUnit.fulfilled,
  effect: ({ payload }, api) => notify(api, { type: 'info', source: 'content', text: `New draft block “${payload.title}” created` }),
});

// --- adaptation -> notifications -----------------------------------------
on({
  actionCreator: saveRules.fulfilled,
  effect: ({ payload }, api) => notify(api, {
    type: 'success', source: 'adaptation',
    text: `Adaptation rules updated: window ${payload.windowSize}, thresholds ${payload.lowerThreshold}–${payload.upperThreshold}`,
  }),
});

// --- any failed request -> error notification -----------------------------
on({
  predicate: (action) => isRejected(action) && !action.meta?.condition && !action.type.startsWith('notifications/'),
  effect: (action, api) => notify(api, {
    type: 'error', source: action.type.split('/')[0], text: `Request failed: ${action.error?.message ?? 'unknown error'}`,
  }),
});
