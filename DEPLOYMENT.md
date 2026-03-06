# SignalPro Deployment Guide

## Vercel Deployment (Recommended)

### Prerequisites

- GitHub account with signalpro repository
- Vercel account (sign up at [vercel.com](https://vercel.com))

### Steps

1. **Connect GitHub to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Select "Import Git Repository"
   - Find and select `signalpro` repo

2. **Configure Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add all variables from `.env.local`:
     ```
     DATABASE_URL
     JWT_SECRET
     JWT_REFRESH_SECRET
     DISCORD_CLIENT_ID
     DISCORD_CLIENT_SECRET
     DISCORD_REDIRECT_URI (set to production URL)
     ALPACA_API_BASE_URL
     API_BASE_URL (set to production URL)
     NODE_ENV=production
     ```

3. **Set Production Database**
   - Create Neon database for production
   - Update `DATABASE_URL` in Vercel
   - Run migrations: `npm run db:push`
   - Seed data: `npm run db:seed`

4. **Update Discord OAuth**
   - Go to Discord Developer Portal
   - Update redirect URI to: `https://yourdomain.vercel.app/api/auth/discord/callback`
   - Update DISCORD_REDIRECT_URI in Vercel

5. **Deploy**
   - Push to main branch: `git push origin main`
   - Vercel auto-deploys
   - Check deployment logs in Vercel dashboard

## Self-Hosted Deployment

### Option A: Heroku

```bash
# Install Heroku CLI
brew install heroku/brew/heroku

# Login
heroku login

# Create app
heroku create signalpro

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
heroku config:set JWT_REFRESH_SECRET=$(openssl rand -base64 32)
heroku config:set DISCORD_CLIENT_ID=...
heroku config:set DISCORD_CLIENT_SECRET=...
heroku config:set DISCORD_REDIRECT_URI=https://signalpro.herokuapp.com/api/auth/discord/callback

# Deploy
git push heroku main

# Run migrations
heroku run npm run db:push

# View logs
heroku logs --tail
```

### Option B: Docker

1. **Build Docker Image**

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build
docker build -t signalpro .

# Run
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=... \
  signalpro
```

2. **Push to Container Registry (e.g., Docker Hub)**

```bash
docker tag signalpro myusername/signalpro
docker push myusername/signalpro
```

### Option C: Manual VPS

1. **SSH into VPS**
```bash
ssh root@your-vps-ip
```

2. **Install Node.js and PostgreSQL**
```bash
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
```

3. **Clone Repository**
```bash
git clone https://github.com/yourusername/signalpro.git
cd signalpro
npm install
```

4. **Create PostgreSQL Database**
```bash
sudo -u postgres createdb signalpro
```

5. **Set Environment Variables**
```bash
nano .env

# Add all required variables
```

6. **Run Migrations**
```bash
npm run db:push
npm run db:seed
```

7. **Build and Start**
```bash
npm run build
npm start
```

8. **Use PM2 for Process Management**
```bash
npm install -g pm2

pm2 start npm --name "signalpro" -- start
pm2 startup
pm2 save
```

9. **Set Up Nginx Reverse Proxy**
```bash
sudo apt-get install nginx

# Create config file
sudo nano /etc/nginx/sites-available/signalpro

# Add:
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/signalpro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

10. **Enable HTTPS with Let's Encrypt**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Database Migrations

### Production Migration Steps

1. **Backup Current Database**
```bash
# Neon backup
pg_dump $DATABASE_URL > backup.sql
```

2. **Run Migrations**
```bash
npm run db:push

# Or with backup
npm run db:migrate
```

3. **Verify Migration**
```bash
npm run db:studio

# Check all tables exist
```

4. **Rollback if Needed**
```sql
-- Manual rollback
ALTER TABLE trades DROP COLUMN IF EXISTS newColumn;
```

## Monitoring & Logs

### Vercel Logs
- Dashboard → Project → Deployments → Logs

### Heroku Logs
```bash
heroku logs --tail
heroku logs --num 50
```

### VPS Logs
```bash
# App logs
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# System logs
journalctl -u signalpro -f
```

## Performance Optimization

1. **Enable Caching**
   - Set Vercel cache headers
   - Configure CDN caching

2. **Database Optimization**
   - Add indexes (already in Prisma schema)
   - Monitor query performance

3. **Code Optimization**
   - Build size analysis: `npm run analyze`
   - Bundle optimization: Next.js Auto Optimization

4. **Image Optimization**
   - Use Next.js Image component
   - Optimize with WebP

## Security Checklist

- [ ] Set strong JWT secrets (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Set secure database password
- [ ] Configure CORS if needed
- [ ] Enable rate limiting (ready in code)
- [ ] Rotate secrets periodically
- [ ] Monitor for suspicious activity
- [ ] Keep dependencies updated

## Backup & Recovery

### Database Backup

```bash
# Neon backup (automatic daily)
# Manual backup:
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Code Backup
- GitHub automatically backs up all code
- Enable GitHub backup & restore

## Scaling

### Horizontal Scaling (Multiple Instances)

- Use load balancer (Vercel handles automatically)
- Session storage (use database or Redis)
- Database replication/failover

### Vertical Scaling (Bigger Server)

- Upgrade VPS resources
- Increase database size
- Monitor performance metrics

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run type-check
      - run: npm test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## Support & Troubleshooting

### Common Issues

1. **502 Bad Gateway**
   - Check app is running: `pm2 status`
   - Check logs for errors
   - Restart: `pm2 restart signalpro`

2. **Database Connection Failed**
   - Verify DATABASE_URL
   - Check database is running
   - Check firewall rules

3. **Out of Memory**
   - Increase Node heap: `NODE_OPTIONS="--max-old-space-size=4096" npm start`
   - Check for memory leaks
   - Upgrade server

## Summary

| Platform | Ease | Cost | Control |
|----------|------|------|---------|
| Vercel | Very Easy | Free-$200/mo | Low |
| Heroku | Easy | Free-$50+/mo | Medium |
| Docker | Medium | Varies | High |
| VPS | Hard | $5-50/mo | Very High |

**Recommendation**: Start with Vercel for quick deployment, migrate to VPS as you scale.
