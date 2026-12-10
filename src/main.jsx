import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/styles/tema.css';
import './ui/styles/global.css';
import App from './App.jsx';
import { ExpedienteProvider } from './state/ExpedienteProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ExpedienteProvider>
      <App />
    </ExpedienteProvider>
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
