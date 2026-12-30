import { http } from '../../../shared/api/httpClient';

export const attemptsApi = {
  getAll: () => http('/attempts'),
};
