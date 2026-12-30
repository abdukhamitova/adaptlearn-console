import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { RequireAuth, LoginPage, loadProfilePage } from '../features/auth';
import { loadDashboardPage } from '../features/dashboard';
import { loadLearnersPage, loadLearnerDetailPage } from '../features/learners';
import { loadAttemptsPage } from '../features/attempts';
import { loadContentPage } from '../features/content';
import { loadAdaptationPage } from '../features/adaptation';
import { loadNotificationsPage } from '../features/notifications';
import { loadSettingsPage } from '../features/settings';
import { ErrorState } from '../shared/ui';

/**
 * Every page is a separate chunk that is downloaded when the route is first opened.
 * Only LoginPage (1 kB) is in the main bundle: as a chunk it cost one more request
 * on the first screen and made it slower.
 */
const ProfilePage = lazy(loadProfilePage);
const DashboardPage = lazy(loadDashboardPage);
const LearnersPage = lazy(loadLearnersPage);
const LearnerDetailPage = lazy(loadLearnerDetailPage);
const ContentPage = lazy(loadContentPage);
const AdaptationPage = lazy(loadAdaptationPage);
const NotificationsPage = lazy(loadNotificationsPage);
const SettingsPage = lazy(loadSettingsPage);
const AttemptsPage = lazy(loadAttemptsPage);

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
