import { http } from '../../../shared/api/httpClient';

export const contentApi = {
  list: () => http('/content'),
  create: (unit) => http('/content', { method: 'POST', body: unit }),
  update: (id, changes) => http(`/content/${id}`, { method: 'PATCH', body: changes }),
  remove: (id) => http(`/content/${id}`, { method: 'DELETE' }),
};
