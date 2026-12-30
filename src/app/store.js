import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authReducer, logout } from '../features/auth';
import { dashboardReducer } from '../features/dashboard';
import { learnersReducer } from '../features/learners';
import { attemptsReducer } from '../features/attempts';
import { contentReducer } from '../features/content';
import { adaptationReducer } from '../features/adaptation';
import { notificationsReducer } from '../features/notifications';
import { settingsReducer } from '../features/settings';
import { listenerMiddleware, initSideEffects } from './listeners';

/**
 * Composition root of the state: each feature contributes one reducer.
 * A feature does not know about the others; only this file sees them all.
 */
const appReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  learners: learnersReducer,
  attempts: attemptsReducer,
  content: contentReducer,
  adaptation: adaptationReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

/** On logout every feature returns to its initial state (settings are kept). */
const rootReducer = (state, action) => {
  if (action.type === logout.type) {
    return appReducer({ settings: state.settings }, action);
  }
  return appReducer(state, action);
};

export function makeStore(preloadedState) {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
  });
  initSideEffects(store.getState());
  return store;
}

export const store = makeStore();
