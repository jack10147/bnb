import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './components/season.css';
import App from './App.jsx';
import { registerSW } from './offline/register.js';
createRoot(document.getElementById('root')).render(
  <App />,
);
registerSW();
