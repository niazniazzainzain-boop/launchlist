import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import '../styles/Dashboard.css';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY || 'pk_test_your_key');

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const referralCode = searchParams.get('ref');

  useEffect(() => {
    if (referralCode) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [referralCode]);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`/api/user/${referralCode}`);
      setUser(res.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const res = await axios.post('/api/checkout', {
        email: user.email,
        referral_code: referralCode,
        price_id: process.env.REACT_APP_STRIPE_PRICE_ID || 'price_test'
      });

      const stripe = await stripePromise;
      await stripe.redirectToCheckout({ sessionId: res.data.sessionId });
    } catch (error) {
      alert('Error initiating checkout: ' + (error.response?.data?.error || 'Try again'));
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (!user) return <div className="container"><p>User not found. <a href="/">Go back</a></p></div>;

  const referralUrl = `${window.location.origin}/join?ref=${user.referral_code}`;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="container">
          <h1 className="logo">🚀 Launchlist</h1>
          <div className="nav-links">
            <a href="/">Home</a>
            <a href="/leaderboard">Leaderboard</a>
          </div>
        </div>
      </nav>

      <div className="container dashboard-content">
        <h1>Your Dashboard</h1>

        <div className="profile-card">
          <h2>📊 Your Profile</h2>
          <div className="profile-info">
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Rank:</strong> #{user.rank}</p>
            <p><strong>Referrals:</strong> {user.referral_count}</p>
            <p><strong>Status:</strong> {user.premium ? '⭐ Premium' : '🆓 Free'}</p>
          </div>
        </div>

        <div className="referral-card">
          <h2>🔗 Your Referral Link</h2>
          <div className="referral-link-box">
            <input 
              type="text" 
              value={referralUrl} 
              readOnly 
              className="link-input"
            />
            <CopyToClipboard text={referralUrl} onCopy={handleCopy}>
              <button className="btn btn-secondary">
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
            </CopyToClipboard>
          </div>
          <p className="hint">Share this link to gain referrals and climb the leaderboard!</p>
        </div>

        <div className="share-card">
          <h2>📱 Share on Social Media</h2>
          <div className="share-buttons">
            <a 
              href={`https://twitter.com/intent/tweet?text=Join the exclusive Launchlist waitlist! Use my referral code to start climbing the leaderboard. ${referralUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-twitter"
            >
              🐦 Share on Twitter
            </a>
            <a 
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-facebook"
            >
              f Share on Facebook
            </a>
            <a 
              href={`mailto:?subject=Join Launchlist&body=Check out this exclusive waitlist! ${referralUrl}`}
              className="btn btn-email"
            >
              ✉️ Share via Email
            </a>
            <a 
              href={`https://wa.me/?text=Join the exclusive Launchlist! ${referralUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              💬 Share on WhatsApp
            </a>
          </div>
        </div>

        {!user.premium && (
          <div className="premium-card">
            <h2>⭐ Upgrade to Premium</h2>
            <p>Get exclusive benefits and priority access!</p>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleCheckout}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? 'Processing...' : 'Upgrade to Premium'}
            </button>
          </div>
        )}
      </div>

      <footer>
        <p>&copy; 2024 Launchlist. All rights reserved.</p>
      </footer>
    </div>
  );
}
