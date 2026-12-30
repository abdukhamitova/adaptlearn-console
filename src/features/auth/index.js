// Public API of the auth feature. Other parts of the app import ONLY from here.
export { default as authReducer, login, logout, SESSION_KEY, selectIsAuthenticated, selectCurrentUser, selectToken } from './model/authSlice';
export { RequireAuth } from './components/RequireAuth';
export { default as LoginPage } from './containers/LoginPage'; // entry page, stays in the main bundle
export const loadProfilePage = () => import('./containers/ProfilePage');
