import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { TasksProvider } from '@/context/TasksContext';
import { SettingsProvider } from '@/lib/settings';
import { ChecklistProvider } from '@/lib/checklist';
import './styles/tokens.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <TasksProvider>
        <ChecklistProvider>
          <RouterProvider router={router} />
        </ChecklistProvider>
      </TasksProvider>
    </SettingsProvider>
  </StrictMode>,
);
