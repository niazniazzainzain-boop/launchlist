import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Pages
import LandingPage from './pages/Landing';
import DashboardPage from './pages/Dashboard';
import LeaderboardPage from './pages/Leaderboard';
import AdminPage from './pages/Admin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/join" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/success" element={<SuccessPage />} />
      </Routes>
    </BrowserRouter>
  );
}

function SuccessPage() {
  return (
    <div className="container">
      <div className="success-card">
        <h1>🎉 Payment Successful!</h1>
        <p>Your premium account has been activated.</p>
        <a href="/dashboard" className="btn btn-primary">Go to Dashboard</a>
      </div>
    </div>
  );
}

export default App;
