import React from 'react';
import ReactDOM from 'react-dom/client';
import '@nextband/ui/tokens.css';
import '@nextband/ui/typography.css';
import '@nextband/ui/components.css';
import './styles/app.css';
import { App } from './app/App.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
