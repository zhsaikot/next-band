import React from 'react';
import ReactDOM from 'react-dom/client';
import '@nextband/ui/tokens.css';
import '@nextband/ui/typography.css';
import '@nextband/ui/components.css';
import './styles/app.css';
import { App } from './app/App.tsx';
import { PwaProvider } from './pwa/PwaProvider.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PwaProvider><App /></PwaProvider>
  </React.StrictMode>,
);
