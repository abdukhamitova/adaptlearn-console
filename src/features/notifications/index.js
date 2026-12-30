export { default as notificationsReducer, notificationAdded, fetchNotifications } from './model/notificationsSlice';
export { NotificationBell } from './containers/NotificationBell';
export const loadNotificationsPage = () => import('./containers/NotificationsPage');
