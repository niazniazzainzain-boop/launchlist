import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/Admin.css';

export default function Admin() {
  const [adminToken, setAdminToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [stats, setStats] = useState(null);
  const [signups, setSignups] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get('/api/admin/users', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setStats(res.data.stats);
      setAuthenticated(true);
      fetchSignups();
    } catch (error) {
      alert('Invalid admin token');
    }
  };

  const fetchSignups = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/recent-signups', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setSignups(res.data.signups);
    } catch (error) {
      console.error('Error fetching signups:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-login">
        <div className="container">
          <div className="login-card">
            <h1>🔐 Admin Dashboard</h1>
            <form onSubmit={handleLogin}>
              <input
                type="password"
                placeholder="Admin Token"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary">Login</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <nav className="navbar">
        <div className="container">
          <h1 className="logo">🚀 Launchlist Admin</h1>
          <button 
            className="btn btn-secondary"
            onClick={() => {
              setAuthenticated(false);
              setAdminToken('');
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container admin-content">
        <h1>Dashboard</h1>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.total_users}</h3>
              <p>Total Users</p>
            </div>
            <div className="stat-card">
              <h3>{stats.premium_count}</h3>
              <p>Premium Members</p>
            </div>
            <div className="stat-card">
              <h3>{Math.round(stats.avg_referrals || 0)}</h3>
              <p>Avg Referrals</p>
            </div>
            <div className="stat-card">
              <h3>{stats.max_referrals}</h3>
              <p>Max Referrals</p>
            </div>
          </div>
        )}

        <div className="section">
          <h2>Recent Signups</h2>
          <button 
            className="btn btn-secondary"
            onClick={fetchSignups}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>

          <table className="signups-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Email</th>
                <th>Referrals</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {signups.map((signup) => (
                <tr key={signup.id}>
                  <td>#{signup.rank}</td>
                  <td>{signup.email}</td>
                  <td>{signup.referral_count}</td>
                  <td>{new Date(signup.joined_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
