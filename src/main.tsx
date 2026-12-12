import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { TasksProvider } from './context/TasksContext';
import { SelectedDayProvider } from './lib/selectedDay';
import './styles/tokens.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TasksProvider>
      <SelectedDayProvider>
        <RouterProvider router={router} />
      </SelectedDayProvider>
    </TasksProvider>
  </StrictMode>,
);