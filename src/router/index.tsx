import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import LandingPage from '@/pages/LandingPage';
import Onboarding from '@/pages/Onboarding';
import DashboardPage from '@/pages/DashboardPage';
import TasksPage from '@/pages/TasksPage';
import EnergyPage from '@/pages/EnergyPage';
import PreparePage from '@/pages/PreparePage';
import SettingsPage from '@/pages/SettingsPage';
import NotFoundPage from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/onboarding', element: <Onboarding /> },
  {
    element: <Layout />,
    children: [
      { path: '/home', element: <DashboardPage /> },
      { path: '/tasks', element: <TasksPage /> },
      { path: '/energy', element: <EnergyPage /> },
      { path: '/prepare', element: <PreparePage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
  // Старі адреси — щоб не зламати закладки
  { path: '/homepage', element: <Navigate to="/home" replace /> },
  { path: '/queue', element: <Navigate to="/tasks" replace /> },
  { path: '/changequeue', element: <Navigate to="/settings" replace /> },
  { path: '*', element: <NotFoundPage /> },
]);
