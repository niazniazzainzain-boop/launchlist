# Deployment Guide for Launchlist

This guide covers deploying Launchlist to various platforms.

## Prerequisites

- GitHub repository set up
- Stripe account configured
- Email service configured
- Domain name (optional but recommended)

## Local Development

```bash
npm run install-all
npm run dev
```

## Build for Production

```bash
# Build the React frontend
cd client
npm run build
cd ..

# The backend is ready to run as-is with:
cd server
npm start
```

## Deployment Options

### 1. Heroku

```bash
# Install Heroku CLI
heroku login

# Create app
heroku create your-app-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set STRIPE_SECRET_KEY=sk_live_xxxxx
heroku config:set EMAIL_USER=your-email
heroku config:set EMAIL_PASS=your-password
heroku config:set FRONTEND_URL=https://your-app-name.herokuapp.com
heroku config:set ADMIN_TOKEN=your_secure_token

# Deploy
git push heroku main
```

### 2. DigitalOcean App Platform

1. Connect your GitHub repository to DigitalOcean
2. Create a new App
3. Set the run command: `cd server && npm install && npm start`
4. Add PostgreSQL database
5. Set environment variables in the dashboard
6. Deploy

### 3. Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Init project
railway init

# Set environment variables
railway variables set STRIPE_SECRET_KEY=sk_live_xxxxx

# Deploy
railway up
```

### 4. AWS EC2 + RDS

1. Launch an EC2 instance (Ubuntu 20.04)
2. Create an RDS PostgreSQL database
3. SSH into your instance
4. Clone the repository
5. Install Node.js and npm
6. Install PM2: `npm install -g pm2`
7. Set environment variables
8. Start the server: `pm2 start server/index.js --name launchlist`
9. Set up SSL with Let's Encrypt

### 5. Docker Deployment

```dockerfile
# Dockerfile for backend
FROM node:18-alpine

WORKDIR /app

COPY server/package*.json ./

RUN npm install

COPY server/ .

EXPOSE 3001

CMD ["node", "index.js"]
```

## Environment Variables for Production

```env
# Database
DATABASE_URL=postgres://username:password@host:5432/launchlist

# Stripe
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret

# Email
EMAIL_SERVICE=sendgrid  # or gmail, other services
EMAIL_USER=apikey  # for SendGrid
EMAIL_PASS=your_password

# Frontend
FRONTEND_URL=https://your-domain.com

# Admin
ADMIN_TOKEN=your_very_secure_random_token

# Node
NODE_ENV=production
PORT=3001
```

## Database Migration

### From Development to Production

1. Export your development database:
```bash
pg_dump -U user launchlist > backup.sql
```

2. Import to production:
```bash
psql -U user -h production-host launchlist < backup.sql
```

Or just run the initialization script on production - it will create tables if they don't exist.

## SSL/TLS Setup

### Let's Encrypt with Nginx

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
```

### Reverse Proxy Configuration (Nginx)

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## Monitoring

### PM2 Monitoring

```bash
# Install PM2 Plus
pm2 plus

# Monitor your app
pm2 monit
```

### Health Checks

Add monitoring to check if your app is running:
```bash
curl https://your-domain.com/health
```

## Backup Strategy

1. **Database backups**: Set up automated daily backups with your hosting provider
2. **Code backups**: GitHub is your backup
3. **Email archives**: Keep records of important communications

## Performance Optimization

1. **Enable caching headers**:
```javascript
app.use(express.static('client/build', {
  maxAge: '1d'
}));
```

2. **Database indexing** - Already configured in schema

3. **Stripe batching** - Use Stripe batch APIs for mass operations

## Scaling

As your waitlist grows:

1. **Database**: Consider upgrading to a larger PostgreSQL instance
2. **Caching**: Add Redis for session/leaderboard caching
3. **API**: Use load balancing (Nginx, AWS ALB)
4. **Email**: Use a dedicated email service (SendGrid, AWS SES)
5. **CDN**: Use CloudFront or similar for static assets

## Troubleshooting

### App won't start
- Check NODE_ENV is set to production
- Verify DATABASE_URL
- Check logs: `heroku logs --tail`

### Database connection issues
- Verify connection string
- Check firewall rules
- Ensure database is running

### Email not sending
- Check email service credentials
- Verify sender email is authorized
- Check spam folder

### Stripe errors
- Use correct API keys (live vs test)
- Check webhook signing secret
- Verify IP allowlist if applicable

---

Need help? Check the README.md or open an issue!
