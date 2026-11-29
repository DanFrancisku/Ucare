import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import { App } from './app/App';
import { AppStateProvider } from './app/AppState';
import { ToastProvider } from './app/Toast';
import { CareDataProvider } from './store/CareDataContext';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <CareDataProvider>
      <AppStateProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AppStateProvider>
    </CareDataProvider>
  </StrictMode>,
);
