import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ConfigProvider, theme } from 'antd';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#00f0ff',
          fontFamily: 'Outfit, sans-serif',
          colorBgContainer: 'rgba(16, 23, 42, 0.45)', // Glassmorphism background for Antd components
          colorBorder: 'rgba(255, 255, 255, 0.08)',
        },
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>,
);
