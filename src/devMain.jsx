import React from 'react';
import ReactDOM from 'react-dom/client';
import DevAdminApp from './DevAdminApp.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('dev-root')).render(
  <React.StrictMode>
    <DevAdminApp />
  </React.StrictMode>
);
