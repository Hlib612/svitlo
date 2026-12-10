import { createBrowserRouter } from 'react-router-dom';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage';
import QueuePage from '@/pages/QueuePage';
import Onboarding from '@/pages/Onboarding';
import EnergyPage from '@/pages/EnergyPage';
import NotFoundPage from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'queue', element: <QueuePage /> },
            { path: 'energy', element: <EnergyPage/>},
      { path: 'onboarding', element: <Onboarding /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
