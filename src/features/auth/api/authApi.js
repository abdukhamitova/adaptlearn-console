import { http } from '../../../shared/api/httpClient';

/** Data-access layer of the auth feature: only HTTP calls, no state. */
export const authApi = {
  login: (credentials) => http('/auth/login', { method: 'POST', body: credentials }),
  getProfile: () => http('/auth/me'),
  updateProfile: (changes) => http('/auth/me', { method: 'PATCH', body: changes }),
};
