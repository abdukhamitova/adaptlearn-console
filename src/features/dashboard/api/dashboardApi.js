import { http } from '../../../shared/api/httpClient';

export const dashboardApi = {
  getSummary: () => http('/analytics/summary'),
};
