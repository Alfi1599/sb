import React from 'react';
import ReactDOM from 'react-dom/client';
import SundaramBakery from './App.jsx';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SundaramBakery mode="admin" />
  </React.StrictMode>
);
