import { http } from '../../../shared/api/httpClient';

export const notificationsApi = {
  list: () => http('/notifications'),
};
