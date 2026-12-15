import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/base.css';
import './styles/layout.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/opportunities.css';
import './styles/applications.css';
import './styles/activities.css';
import './styles/offers.css';
import './styles/details.css';
import './styles/opportunityDetails.css';

createRoot(document.getElementById('ksp-root')).render(<React.StrictMode><BrowserRouter><div className="ksp-portal-root"><App /></div></BrowserRouter></React.StrictMode>);
