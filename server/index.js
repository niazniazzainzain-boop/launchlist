const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { Pool } = require('pg');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://user:password@localhost:5432/launchlist'
});

// Email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Initialize database
async function initializeDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        referral_code VARCHAR(50) UNIQUE NOT NULL,
        referral_count INT DEFAULT 0,
        rank INT DEFAULT 0,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        verified BOOLEAN DEFAULT FALSE,
        premium BOOLEAN DEFAULT FALSE
      );

      CREATE TABLE IF NOT EXISTS referrals (
        id SERIAL PRIMARY KEY,
        referrer_id INT REFERENCES users(id),
        referred_id INT REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id),
        email_type VARCHAR(50),
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20)
      );

      CREATE TABLE IF NOT EXISTS stripe_customers (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id),
        stripe_customer_id VARCHAR(255) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
      CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

// Helper function to generate referral code
function generateReferralCode() {
  return crypto.randomBytes(6).toString('hex').toUpperCase();
}

// Helper function to send email
async function sendEmail(email, subject, html) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
}

// Helper function to update leaderboard ranks
async function updateRanks() {
  try {
    await pool.query(`
      UPDATE users 
      SET rank = (
        SELECT COUNT(*) 
        FROM users u2 
        WHERE u2.referral_count >= users.referral_count
      )
      ORDER BY referral_count DESC
    `);
  } catch (error) {
    console.error('Rank update error:', error);
  }
}

// API Routes

// 1. Join Waitlist
app.post('/api/join', async (req, res) => {
  try {
    const { email, referrer_code } = req.body;

    // Check if email already exists
    const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const referral_code = generateReferralCode();
    
    // Insert user
    const result = await pool.query(
      'INSERT INTO users (email, referral_code) VALUES ($1, $2) RETURNING *',
      [email, referral_code]
    );
    const user = result.rows[0];

    // Handle referral
    if (referrer_code) {
      const referrer = await pool.query(
        'SELECT * FROM users WHERE referral_code = $1',
        [referrer_code]
      );
      if (referrer.rows.length > 0) {
        await pool.query(
          'INSERT INTO referrals (referrer_id, referred_id) VALUES ($1, $2)',
          [referrer.rows[0].id, user.id]
        );
        await pool.query(
          'UPDATE users SET referral_count = referral_count + 1 WHERE id = $1',
          [referrer.rows[0].id]
        );
      }
    }

    // Update ranks
    await updateRanks();

    // Send welcome email
    await sendEmail(email, 'Welcome to Launchlist!', `
      <h2>Welcome to Launchlist! 🚀</h2>
      <p>You've been added to our exclusive waitlist.</p>
      <p><strong>Your Referral Code:</strong> ${referral_code}</p>
      <p>Share your code with friends to climb the leaderboard!</p>
      <p>Referral Link: ${process.env.FRONTEND_URL}/join?ref=${referral_code}</p>
    `);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        referral_code: user.referral_code,
        referral_count: user.referral_count,
        rank: user.rank
      }
    });
  } catch (error) {
    console.error('Join error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 2. Get User Profile
app.get('/api/user/:referral_code', async (req, res) => {
  try {
    const { referral_code } = req.params;
    const result = await pool.query(
      'SELECT id, email, referral_code, referral_count, rank, joined_at, premium FROM users WHERE referral_code = $1',
      [referral_code]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 3. Get Leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const limit = req.query.limit || 100;
    const result = await pool.query(
      'SELECT id, email, referral_code, referral_count, rank FROM users ORDER BY referral_count DESC LIMIT $1',
      [limit]
    );
    res.json({ leaderboard: result.rows });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 4. Get Stats
app.get('/api/stats', async (req, res) => {
  try {
    const totalUsers = await pool.query('SELECT COUNT(*) FROM users');
    const totalReferrals = await pool.query('SELECT COUNT(*) FROM referrals');
    const premiumUsers = await pool.query('SELECT COUNT(*) FROM users WHERE premium = true');
    
    res.json({
      total_users: parseInt(totalUsers.rows[0].count),
      total_referrals: parseInt(totalReferrals.rows[0].count),
      premium_users: parseInt(premiumUsers.rows[0].count)
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 5. Create Stripe Checkout Session
app.post('/api/checkout', async (req, res) => {
  try {
    const { email, referral_code, price_id } = req.body;

    // Get user
    const userResult = await pool.query(
      'SELECT * FROM users WHERE referral_code = $1',
      [referral_code]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Check or create Stripe customer
    let stripeCustomerId;
    const customerCheck = await pool.query(
      'SELECT stripe_customer_id FROM stripe_customers WHERE user_id = $1',
      [user.id]
    );

    if (customerCheck.rows.length > 0) {
      stripeCustomerId = customerCheck.rows[0].stripe_customer_id;
    } else {
      const customer = await stripe.customers.create({
        email: email
      });
      stripeCustomerId = customer.id;
      await pool.query(
        'INSERT INTO stripe_customers (user_id, stripe_customer_id) VALUES ($1, $2)',
        [user.id, stripeCustomerId]
      );
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      line_items: [
        {
          price: price_id,
          quantity: 1
        }
      ],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard?ref=${referral_code}`,
      metadata: {
        user_id: user.id,
        referral_code: referral_code
      }
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 6. Webhook for Stripe
app.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  
  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata.user_id;

      await pool.query(
        'UPDATE users SET premium = true WHERE id = $1',
        [userId]
      );

      // Send premium email
      const userResult = await pool.query('SELECT email FROM users WHERE id = $1', [userId]);
      if (userResult.rows.length > 0) {
        await sendEmail(userResult.rows[0].email, 'Premium Activated! 🎉', `
          <h2>Welcome to Launchlist Premium!</h2>
          <p>Your premium account is now active.</p>
        `);
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

// 7. Admin Dashboard - Get User Stats
app.get('/api/admin/users', async (req, res) => {
  try {
    const adminToken = req.headers.authorization?.split(' ')[1];
    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN premium = true THEN 1 ELSE 0 END) as premium_count,
        AVG(referral_count) as avg_referrals,
        MAX(referral_count) as max_referrals
      FROM users
    `);

    res.json({ stats: result.rows[0] });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 8. Admin - Get Recent Signups
app.get('/api/admin/recent-signups', async (req, res) => {
  try {
    const adminToken = req.headers.authorization?.split(' ')[1];
    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(`
      SELECT id, email, referral_count, rank, joined_at 
      FROM users 
      ORDER BY joined_at DESC 
      LIMIT 50
    `);

    res.json({ signups: result.rows });
  } catch (error) {
    console.error('Recent signups error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  await initializeDatabase();
  console.log(`Server running on port ${PORT}`);
});
