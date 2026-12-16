import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { RequireAuth, LoginPage, ProfilePage } from '../features/auth';
import { DashboardPage } from '../features/dashboard';
import { LearnersPage, LearnerDetailPage } from '../features/learners';
import { ContentPage } from '../features/content';
import { AdaptationPage } from '../features/adaptation';
import { NotificationsPage } from '../features/notifications';
import { SettingsPage } from '../features/settings';
import { ErrorState } from '../shared/ui';

/** Each feature page is code-split: its bundle loads only when the route is opened. */
const lazyPage = (loader) => async () => ({ Component: (await loader()).default });

export const router = createBrowserRouter([
  { path: '/login', lazy: lazyPage(LoginPage) },
  {
    path: '/',
    element: <RequireAuth><AppLayout /></RequireAuth>,
    errorElement: <ErrorState message="Page failed to load." />,
    children: [
      { index: true, lazy: lazyPage(DashboardPage) },
      { path: 'learners', lazy: lazyPage(LearnersPage) },
      { path: 'learners/:learnerId', lazy: lazyPage(LearnerDetailPage) },
      { path: 'content', lazy: lazyPage(ContentPage) },
      { path: 'adaptation', lazy: lazyPage(AdaptationPage) },
      { path: 'notifications', lazy: lazyPage(NotificationsPage) },
      { path: 'settings', lazy: lazyPage(SettingsPage) },
      { path: 'profile', lazy: lazyPage(ProfilePage) },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
