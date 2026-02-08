import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/Leaderboard.css';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('/api/leaderboard?limit=100');
      setLeaderboard(res.data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) return <div className="container"><p>Loading leaderboard...</p></div>;

  return (
    <div className="leaderboard-page">
      <nav className="navbar">
        <div className="container">
          <h1 className="logo">🚀 Launchlist</h1>
          <div className="nav-links">
            <a href="/">Home</a>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>Join</button>
          </div>
        </div>
      </nav>

      <div className="container leaderboard-content">
        <h1>🏆 Leaderboard</h1>
        <p className="subtitle">Top waitlist members by referral count</p>

        {leaderboard.length === 0 ? (
          <p>No users yet. Be the first!</p>
        ) : (
          <div className="leaderboard-table">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Email</th>
                  <th>Referrals</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((user, index) => (
                  <tr key={user.id} className={index < 3 ? 'top-3' : ''}>
                    <td className="rank">{getMedalEmoji(index + 1)}</td>
                    <td className="email">{user.email.substring(0, user.email.indexOf('@'))}...</td>
                    <td className="referrals"><strong>{user.referral_count}</strong></td>
                    <td className="action">
                      <button 
                        className="btn btn-small"
                        onClick={() => navigate(`/dashboard?ref=${user.referral_code}`)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <footer>
        <p>&copy; 2024 Launchlist. All rights reserved.</p>
      </footer>
    </div>
  );
}
