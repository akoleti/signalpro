# SignalPro Setup Guide

This guide walks you through setting up and running SignalPro locally and in production.

## Prerequisites

- Node.js 18+ (using v25.6.1)
- PostgreSQL database (Neon for free PostgreSQL)
- Discord app (for OAuth)
- Alpaca account (for trading integration)

## Local Development Setup

### 1. Clone Repository

```bash
cd /Users/amar/.openclaw/workspace/signalpro
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create `.env.local` with:

```bash
# Database (use Neon PostgreSQL)
DATABASE_URL="postgresql://[user]:[password]@[host].neon.tech/[database]?sslmode=require"

# JWT Secrets (generate with: openssl rand -base64 32)
JWT_SECRET="<generated-32-char-secret>"
JWT_REFRESH_SECRET="<generated-32-char-secret>"

# Discord OAuth
DISCORD_CLIENT_ID="<your-discord-app-id>"
DISCORD_CLIENT_SECRET="<your-discord-app-secret>"
DISCORD_REDIRECT_URI="http://localhost:3000/api/auth/discord/callback"

# Alpaca
ALPACA_API_BASE_URL="https://paper-api.alpaca.markets"

# API Configuration
API_BASE_URL="http://localhost:3000"

# Node Environment
NODE_ENV="development"
```

### 4. Set Up Database

```bash
# Run migrations
npm run db:push

# Seed with sample data
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 6. View Database (Optional)

```bash
npm run db:studio
```

## Database Setup

### Option A: Neon (Recommended - Free)

1. Sign up at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string
4. Paste into `DATABASE_URL` in `.env.local`

### Option B: Local PostgreSQL

1. Install PostgreSQL
2. Create database: `createdb signalpro`
3. Set `DATABASE_URL="postgresql://localhost/signalpro"`

### Option C: Docker PostgreSQL

```bash
docker run --name signalpro-db \
  -e POSTGRES_DB=signalpro \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:latest

# Then set DATABASE_URL="postgresql://postgres:password@localhost:5432/signalpro"
```

## Discord OAuth Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create new application
3. Go to OAuth2 → General
4. Add Redirect URI: `http://localhost:3000/api/auth/discord/callback`
5. Copy Client ID and Secret to `.env.local`

## Test Users

After seeding, use these credentials to login:

| Email | Password | Role |
|-------|----------|------|
| owner@example.com | TestPassword123 | OWNER |
| subscriber@example.com | TestPassword123 | SUBSCRIBER |
| free@example.com | TestPassword123 | FREE |

## Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run db:push         # Sync database schema
npm run db:seed         # Seed with sample data
npm run db:studio       # Open Prisma Studio

# Testing
npm test                # Run tests
npm run test:watch      # Run tests in watch mode

# Code Quality
npm run lint            # Run ESLint
npm run type-check      # Run TypeScript check

# Production
npm run build           # Build for production
npm start               # Start production server
```

## Project Structure

```
signalpro/
├── app/                 # Next.js App Router
│   ├── (auth)/         # Auth pages (login, register)
│   ├── (dashboard)/    # Protected dashboard
│   │   ├── layout.tsx
│   │   ├── page.tsx    # Dashboard home
│   │   ├── trades/     # Trade management
│   │   └── settings/   # User settings
│   └── api/            # API routes
├── components/         # React components
├── lib/               # Utilities & helpers
├── prisma/            # Database schema & migrations
├── __tests__/         # Test files
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Building TypeScript

```bash
# Type check
npm run type-check

# Build
npm run build

# View generated files
ls -la .next/
```

## Troubleshooting

### Database Connection Error

```
Error: Can't reach database server at...
```

**Solution**: Check DATABASE_URL is correct and database is running

### Missing Environment Variables

```
Error: Environment variable not found: DATABASE_URL
```

**Solution**: Create `.env.local` with required variables (see step 3 above)

### Port 3000 Already in Use

```bash
# Kill process on port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### TypeScript Errors

```bash
npm run type-check
```

Check the errors and fix imports/types

### Tests Failing

```bash
npm test -- --passWithNoTests    # Run with no-test pass
npm run test:watch               # Run in watch mode
```

## Development Workflow

1. Create feature branch: `git checkout -b feature/xyz`
2. Make changes
3. Test locally: `npm run test && npm run type-check`
4. Commit: `git commit -m "feat: description"`
5. Push: `git push origin feature/xyz`

## Next Steps

1. Configure real Discord app credentials
2. Set up Neon database with production URL
3. Deploy to Vercel or Heroku
4. Configure production environment variables
5. Set up CI/CD pipeline

See `DEPLOYMENT.md` for production setup.
