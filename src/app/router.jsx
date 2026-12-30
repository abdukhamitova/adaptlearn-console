import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { RequireAuth, LoginPage, ProfilePage } from '../features/auth';
import { DashboardPage } from '../features/dashboard';
import { LearnersPage, LearnerDetailPage } from '../features/learners';
import { AttemptsPage } from '../features/attempts';
import { ContentPage } from '../features/content';
import { AdaptationPage } from '../features/adaptation';
import { NotificationsPage } from '../features/notifications';
import { SettingsPage } from '../features/settings';
import { ErrorState } from '../shared/ui';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <RequireAuth><AppLayout /></RequireAuth>,
    errorElement: <ErrorState message="Page failed to load." />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'learners', element: <LearnersPage /> },
      { path: 'learners/:learnerId', element: <LearnerDetailPage /> },
      { path: 'attempts', element: <AttemptsPage /> },
      { path: 'content', element: <ContentPage /> },
      { path: 'adaptation', element: <AdaptationPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
