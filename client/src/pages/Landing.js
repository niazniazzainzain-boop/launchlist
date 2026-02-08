import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Landing.css';

export default function Landing() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total_users: 0, total_referrals: 0, premium_users: 0 });

  const referrerCode = searchParams.get('ref');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await axios.post('/api/join', {
        email,
        referrer_code: referrerCode || null
      });

      setMessage('✅ Joined successfully! Check your email.');
      setTimeout(() => {
        navigate(`/dashboard?ref=${res.data.user.referral_code}`);
      }, 1500);
    } catch (error) {
      setMessage('❌ ' + (error.response?.data?.error || 'Error joining waitlist'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing">
      <nav className="navbar">
        <div className="container">
          <h1 className="logo">🚀 Launchlist</h1>
          <div className="nav-links">
            <a href="/">Home</a>
            <a href="/leaderboard">Leaderboard</a>
            <button className="btn btn-secondary" onClick={() => {
              const ref = new URLSearchParams(window.location.search).get('ref');
              if (ref) navigate(`/dashboard?ref=${ref}`);
            }}>Dashboard</button>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="container">
          <h2>Join the Exclusive Waitlist</h2>
          <p>Get early access and climb the leaderboard by inviting friends</p>

          <form className="signup-form" onSubmit={handleJoin}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Joining...' : 'Join Now'}
            </button>
          </form>

          {message && <p className={`message ${message.includes('✅') ? 'success' : 'error'}`}>{message}</p>}

          <div className="stats">
            <div className="stat-card">
              <h3>{stats.total_users.toLocaleString()}</h3>
              <p>People on Waitlist</p>
            </div>
            <div className="stat-card">
              <h3>{stats.total_referrals.toLocaleString()}</h3>
              <p>Total Referrals</p>
            </div>
            <div className="stat-card">
              <h3>{stats.premium_users.toLocaleString()}</h3>
              <p>Premium Members</p>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>How It Works</h2>
          <div className="features-grid">
            <div className="feature">
              <h3>📧 Join the Waitlist</h3>
              <p>Sign up with your email to secure your spot.</p>
            </div>
            <div className="feature">
              <h3>🔗 Share Your Link</h3>
              <p>Invite friends and move up the leaderboard.</p>
            </div>
            <div className="feature">
              <h3>📊 Climb the Rankings</h3>
              <p>Each successful referral increases your rank.</p>
            </div>
            <div className="feature">
              <h3>⭐ Unlock Premium</h3>
              <p>Get premium access and exclusive benefits.</p>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <p>&copy; 2024 Launchlist. All rights reserved.</p>
      </footer>
    </div>
  );
}
