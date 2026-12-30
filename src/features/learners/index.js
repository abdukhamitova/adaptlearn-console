export { default as learnersReducer } from './model/learnersSlice';
export const loadLearnersPage = () => import('./containers/LearnersPage');
export const loadLearnerDetailPage = () => import('./containers/LearnerDetailPage');
