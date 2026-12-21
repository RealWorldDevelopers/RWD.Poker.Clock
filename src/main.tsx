import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { registerSW } from 'virtual:pwa-register';
import './services/pwa-install-service';

// Register the PWA service worker immediately so the app works 100% offline.
registerSW({ immediate: true });

// Start the React application and attach it to the root page element.
const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
