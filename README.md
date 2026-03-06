# 📊 SignalPro — Trading Signal Tracker

**Status**: 🚀 Project Initiated  
**Version**: 0.1.0 MVP  
**Target Launch**: Q1 2026 (2-3 weeks)  

---

## Overview

**SignalPro** is a web app that bridges **Discord trading signals** to **Alpaca** with **paper trading support**.

### Core Workflow

1. **Monitor Discord** — Read trading setup messages from selected channels
2. **Parse Signals** — Extract ticker, strike, entry price, strategy, quantity
3. **Track Entries** — Store trade setup in database
4. **Paper Trade** — Simulate the trade (no real money at risk)
5. **Track Exits** — Link exit messages to original entries
6. **Measure P&L** — Calculate profit/loss by trade and strategy
7. **Go Live** — Switch to Alpaca live trading when confident

---

## Signal Format

### Entry Example
```
$ABR 06 MAR 26 $9 CALL $0.08 INSIDE BAR + GAP FILL PLAY + PRICE UPGRADE 25 CONTRACTS
```

**Parsed Fields**:
- Ticker: ABR
- Expiration: 06 MAR 26
- Strike: $9
- Type: CALL
- Entry Price: $0.08
- Strategy: INSIDE BAR + GAP FILL PLAY + PRICE UPGRADE
- Quantity: 25

### Exit Example
```
$ABR 🏠 $9 06 MAR 26 CALL 25 $0.08 ➡️ $0.16 💸 100% GAINER
```

**Parsed Fields**:
- Ticker: ABR
- Strike: $9
- Entry: $0.08
- Exit: $0.16
- Result: 100% GAINER (P&L: +$200)

---

## Key Features

### Phase 1: MVP (This Sprint)
- ✅ User authentication (email/Discord OAuth)
- ✅ Discord channel connection
- ✅ Trade signal parsing (regex-based)
- ✅ Paper trading mode
- ✅ Dashboard (open trades, closed trades)
- ✅ Basic analytics (win rate, P&L)
- ✅ Settings (update Discord/Alpaca credentials)

### Phase 2: Enhanced
- Exit strategy management
- Strategy confidence scoring
- Alpaca paper account integration
- Advanced analytics by strategy
- Alerts & notifications

### Phase 3: Advanced
- Alpaca live account integration
- Auto-execute trades
- Backtesting engine
- Risk management rules

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, Tailwind CSS |
| **Backend** | Next.js API Routes |
| **Database** | PostgreSQL (Neon) + Prisma ORM |
| **Auth** | JWT + Discord OAuth |
| **Integrations** | Discord API, Alpaca API |
| **Forms** | react-hook-form + Zod |
| **Charts** | Recharts |
| **Hosting** | Vercel |

---

## Database Schema

### Core Tables
- **User** — Account information
- **DiscordAccount** — Discord OAuth credentials
- **ChannelSubscription** — Monitored Discord channels
- **AlpacaCredential** — Alpaca API keys (encrypted)
- **ExitStrategy** — User-defined exit strategies
- **Trade** — Entry signals (PAPER or LIVE mode)
- **TradeExit** — Exit signals with P&L calculation
- **TradeAnalytics** — Monthly performance metrics
- **StrategyStats** — Per-strategy performance
- **StrategyConfidence** — Paper vs live comparison

---

## API Endpoints (Planned)

### Auth
- `POST /api/auth/register` — Sign up
- `POST /api/auth/login` — Log in
- `POST /api/auth/discord` — Discord OAuth start
- `GET /api/auth/discord/callback` — OAuth callback
- `POST /api/auth/refresh` — Refresh token

### Discord
- `GET /api/discord/channels` — List user's channels
- `POST /api/discord/channels` — Subscribe to channel
- `DELETE /api/discord/channels/:id` — Unsubscribe

### Trades
- `GET /api/trades` — List trades (filtered by mode)
- `GET /api/trades/:id` — Trade detail
- `POST /api/trades` — Create trade (via Discord parser)
- `PATCH /api/trades/:id` — Update trade mode
- `DELETE /api/trades/:id` — Delete trade

### Trade Exits
- `POST /api/trades/:id/exit` — Record exit
- `GET /api/trades/:id/exit` — Get exit info

### Analytics
- `GET /api/analytics/summary` — Monthly stats
- `GET /api/analytics/by-strategy` — Per-strategy metrics
- `GET /api/analytics/paper-vs-live` — Comparison

### Alpaca
- `POST /api/alpaca/credentials` — Update API keys
- `GET /api/alpaca/verify` — Test connection

### Settings
- `GET /api/settings` — User settings
- `PATCH /api/settings` — Update settings

---

## Directory Structure

```
signalpro/
├── app/                      # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx
│   ├── (auth)/              # Auth pages (login, register)
│   ├── (dashboard)/         # Protected dashboard
│   │   ├── layout.tsx
│   │   ├── page.tsx         # Dashboard home
│   │   ├── trades/          # Trade management
│   │   ├── analytics/       # Performance reports
│   │   └── settings/        # User settings
│   └── api/                 # API routes
│       ├── auth/
│       ├── discord/
│       ├── trades/
│       ├── analytics/
│       └── alpaca/
├── components/               # React components
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── TradeTable.tsx
│   ├── forms/
│   └── charts/
├── lib/                      # Utilities & helpers
│   ├── auth.ts              # JWT, bcrypt
│   ├── db.ts                # Prisma singleton
│   ├── parser.ts            # Signal parser
│   ├── validators.ts        # Zod schemas
│   └── constants.ts         # Enums, config
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.js              # Sample data
├── public/                   # Static assets
├── .env.example
├── .env.local               # Local secrets (git ignored)
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

---

## Getting Started (Development)

### 1. Clone & Install
```bash
cd signalpro
npm install
```

### 2. Set Up Database
```bash
# Create .env.local with Neon connection
cp .env.example .env.local
# Update DATABASE_URL with your Neon connection string

# Run migrations
npm run db:push

# Seed sample data
npm run db:seed
```

### 3. Configure Secrets
```bash
# Generate JWT secrets
openssl rand -base64 32

# Set in .env.local:
# JWT_SECRET=<generated>
# JWT_REFRESH_SECRET=<generated>
# DISCORD_CLIENT_ID=<from Discord app>
# DISCORD_CLIENT_SECRET=<from Discord app>
```

### 4. Start Dev Server
```bash
npm run dev
# Open http://localhost:3000
```

### 5. View Database
```bash
npm run db:studio
```

---

## Subscription Tiers

| Feature | Free | Pro | Enterprise |
|---------|------|-----|-----------|
| **Channels** | 1 | 5 | Unlimited |
| **Trades/Month** | 50 | 2,000 | Unlimited |
| **Exit Strategies** | 3 | 10 | Unlimited |
| **Analytics History** | 30d | 1yr | Unlimited |
| **Alpaca Integration** | ❌ | ✅ | ✅ |
| **Price** | Free | $14.99/mo | $49.99/mo |

---

## Deployment

### Vercel (Recommended)
```bash
# Push to GitHub
git push origin main

# Connect to Vercel at vercel.com
# Set environment variables in Vercel dashboard
# Auto-deploys on git push
```

### Manual Deployment
```bash
npm run build
npm start
```

---

## Development Roadmap

### Week 1: Core MVP
- [ ] User auth (email/password)
- [ ] Discord OAuth
- [ ] Signal parser (regex)
- [ ] Paper trading toggle
- [ ] Basic dashboard
- [ ] Database seed

### Week 2: Polish & Testing
- [ ] Form validation
- [ ] Error handling
- [ ] Unit tests
- [ ] Integration tests
- [ ] Staging deployment

### Week 3+: Enhanced Features
- [ ] Alpaca integration
- [ ] Exit strategy management
- [ ] Advanced analytics
- [ ] Billing (Stripe)
- [ ] Mobile responsive

---

## Security

- ✅ Passwords hashed with bcryptjs
- ✅ JWT token authentication
- ✅ Alpaca credentials encrypted at rest
- ✅ Discord OAuth with PKCE
- ✅ RBAC enforcement
- ✅ Rate limiting (ready)

---

## Testing

```bash
# Run tests
npm run test

# Watch mode
npm run test:watch

# Type checking
npm run type-check

# Linting
npm run lint
```

---

## Contributing

1. Create feature branch: `git checkout -b feature/xyz`
2. Make changes
3. Test locally: `npm run test && npm run type-check`
4. Commit: `git commit -m "feat: description"`
5. Push: `git push origin feature/xyz`
6. Open PR

---

## License

MIT

---

## Support

- GitHub Issues: [signalpro/issues](https://github.com/akoleti/signalpro/issues)
- Email: support@signalpro.local
- Discord: [Join Community]

---

**Ready to build?** See `MVP_SPEC.md` for detailed requirements.

*Last Updated: March 5, 2026*
