import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { ProgressProvider } from './context/ProgressContext';
import './index.css';

// HashRouter: funciona em qualquer hospedagem estática (GitHub Pages etc.)
// sem precisar de regra de rewrite.
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </HashRouter>
  </React.StrictMode>,
);
