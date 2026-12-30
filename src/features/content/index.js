export { default as contentReducer, changeStatus, createUnit } from './model/contentSlice';
export const loadContentPage = () => import('./containers/ContentPage');
