# 🚀 Launchlist - Viral Waitlist System

A powerful, ready-to-launch waitlist system with referral mechanics, leaderboard, social sharing, email notifications, and Stripe premium integration.

## ✨ Features

- **📧 Email Capture** - Collect emails from interested users
- **🔗 Referral Mechanics** - Users get a unique referral code to share and climb the leaderboard
- **📊 Live Leaderboard** - Real-time ranking based on referral count
- **📱 Social Sharing** - Share on Twitter, Facebook, WhatsApp, and Email
- **📨 Email Notifications** - Automated welcome emails and referral notifications
- **💳 Stripe Integration** - Premium subscription features
- **🔐 Admin Dashboard** - Monitor signups, stats, and user activity
- **📱 Responsive Design** - Works perfectly on desktop and mobile

## 🛠️ Tech Stack

### Backend
- **Node.js** with **Express.js**
- **PostgreSQL** database
- **Stripe API** for payments
- **Nodemailer** for email notifications
- **JWT** for authentication

### Frontend
- **React 18**
- **React Router** for navigation
- **Stripe.js** for payment integration
- **Axios** for API calls
- **CSS3** with responsive design

## 📋 Prerequisites

- Node.js v14+
- PostgreSQL 12+
- Stripe Account
- Gmail or other email service for notifications

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd launchlist
npm run install-all
```

### 2. Configure Environment Variables

**Backend (.env)**
```bash
cd server
cp .env.example .env
# Edit .env with your configuration
```

Fill in the values:
```
PORT=3001
DATABASE_URL=postgres://user:password@localhost:5432/launchlist
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FRONTEND_URL=http://localhost:3000
ADMIN_TOKEN=your_secure_admin_token
```

**Frontend (.env)**
```bash
cd ../client
cp .env.example .env
# Edit .env with your Stripe public key
```

Fill in the values:
```
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_your_key
REACT_APP_STRIPE_PRICE_ID=price_your_price_id
```

### 3. Database Setup

Create a PostgreSQL database:
```sql
CREATE DATABASE launchlist;
```

The tables will be automatically created on server start.

### 4. Run the Application

```bash
cd launchlist
npm start
```

This will start both the backend (http://localhost:3001) and frontend (http://localhost:3000).

Or run them separately:
```bash
# Terminal 1 - Backend
cd server && npm start

# Terminal 2 - Frontend
cd client && npm start
```

## 🔑 API Endpoints

### Public Endpoints

**POST /api/join** - Join the waitlist
```json
{
  "email": "user@example.com",
  "referrer_code": "ABC123" // optional
}
```

**GET /api/user/:referral_code** - Get user profile
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "referral_code": "ABC123",
    "referral_count": 5,
    "rank": 2,
    "premium": false
  }
}
```

**GET /api/leaderboard** - Get leaderboard (top 100)
```json
{
  "leaderboard": [
    {
      "id": 1,
      "email": "user@example.com",
      "referral_code": "ABC123",
      "referral_count": 10,
      "rank": 1
    }
  ]
}
```

**GET /api/stats** - Get public stats
```json
{
  "total_users": 150,
  "total_referrals": 500,
  "premium_users": 25
}
```

**POST /api/checkout** - Create Stripe checkout session
```json
{
  "email": "user@example.com",
  "referral_code": "ABC123",
  "price_id": "price_xxx"
}
```

### Admin Endpoints (Require Authorization Header)

**GET /api/admin/users** - Get user statistics
```
Headers: Authorization: Bearer your_admin_token
```

**GET /api/admin/recent-signups** - Get recent signups
```
Headers: Authorization: Bearer your_admin_token
```

## 🎨 Customization

### Colors
Edit the CSS files to change the gradient colors:
- `client/src/App.css`
- `client/src/styles/*.css`

The default gradient uses `#667eea` and `#764ba2`.

### Email Templates
Edit the email templates in `server/index.js` in the `sendEmail` function calls.

### Stripe Integration
1. Get your Stripe keys from https://dashboard.stripe.com
2. Create a product and price in Stripe
3. Add the price ID to your `.env` files
4. Set up webhook signing secret for payment notifications

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  referral_code VARCHAR(50) UNIQUE NOT NULL,
  referral_count INT DEFAULT 0,
  rank INT DEFAULT 0,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN DEFAULT FALSE,
  premium BOOLEAN DEFAULT FALSE
);
```

### Referrals Table
```sql
CREATE TABLE referrals (
  id SERIAL PRIMARY KEY,
  referrer_id INT REFERENCES users(id),
  referred_id INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔒 Security

- Admin endpoints protected with token authentication
- Email validation on signup
- SQL injection protection via parameterized queries
- Secure password handling for Stripe customers
- CORS enabled for frontend access

## 🚀 Deployment

### Heroku
```bash
heroku create launchlist
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

### DigitalOcean / AWS
1. Set up a Node.js app
2. Set up PostgreSQL database
3. Set environment variables
4. Deploy with `npm install && npm start`

### Environment Variables for Production
- Use strong `ADMIN_TOKEN`
- Use production Stripe keys
- Set `NODE_ENV=production`
- Use a proper email service (SendGrid, AWS SES, etc.)
- Enable HTTPS

## 📈 Growth Tips

1. **Viral Loop**: Each signup gets a unique referral code
2. **Leaderboard**: People want to compete and be #1
3. **Social Sharing**: One-click sharing to Twitter, Facebook, WhatsApp
4. **Email Campaigns**: Send reminder emails about referrals
5. **Premium Perks**: Offer exclusive benefits for premium members

## 🐛 Troubleshooting

**Database connection error**
- Check DATABASE_URL format
- Ensure PostgreSQL is running
- Verify database exists

**Email not sending**
- Check email credentials in .env
- Enable "Less secure apps" for Gmail
- Use app-specific password if 2FA enabled

**Stripe errors**
- Verify API keys are correct
- Check webhook signing secret
- Use test keys for development

## 📝 License

MIT License - Feel free to use this for your projects!

## 🤝 Contributing

Contributions welcome! Feel free to submit issues and pull requests.

## 📧 Support

For questions or issues, open an issue on GitHub.

---

**Built with ❤️ for viral growth**
