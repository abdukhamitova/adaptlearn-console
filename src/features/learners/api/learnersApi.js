import { http } from '../../../shared/api/httpClient';

export const learnersApi = {
  getLearners: () => http('/learners'),
  getAttempts: (learnerId) => http(`/learners/${learnerId}/attempts`),
};
