import { http } from '../../../shared/api/httpClient';

export const adaptationApi = {
  getRules: () => http('/adaptation/rules'),
  saveRules: (rules) => http('/adaptation/rules', { method: 'PUT', body: rules }),
};
