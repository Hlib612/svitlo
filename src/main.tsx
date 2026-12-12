import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import './styles/tokens.css';
import { SelectedDayProvider } from './lib/selectedDay';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SelectedDayProvider>
      <RouterProvider router={router} />
    </SelectedDayProvider>
  </StrictMode>,
);
