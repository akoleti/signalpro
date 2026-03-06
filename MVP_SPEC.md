# 🎯 SignalPro MVP Specification

**Scope**: 1 week sprint  
**Timeline**: March 5-12, 2026  
**Estimated Points**: 40 (5 stories × 8 pts each)  

---

## Story Breakdown

### Story 1: User Authentication (8 pts)

**Description**: Users can sign up, log in, and maintain sessions.

**Acceptance Criteria**:
- [x] Register page (email, password, name)
- [x] Login page (email, password)
- [x] Password validation (min 8 chars, 1 uppercase, 1 number)
- [x] JWT token generation (15m access, 7d refresh)
- [x] Session persistence (localStorage)
- [x] Protected routes (redirect to /login if not authenticated)
- [x] Logout functionality
- [x] Error handling (duplicate email, invalid password)

**Database**:
- User table with email, password (hashed), name, role

**API Endpoints**:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout

**Components**:
- RegisterForm (email input, password input, name input, submit)
- LoginForm (email, password, submit)
- ProtectedRoute (redirect if not authenticated)

**Testing**:
- Valid registration → token generated
- Duplicate email → error shown
- Invalid password → validation error
- Login with correct credentials → dashboard
- Session persists on page reload
- Logout → redirects to login

---

### Story 2: Discord Integration (8 pts)

**Description**: Users connect Discord account and select channels to monitor.

**Acceptance Criteria**:
- [x] Discord OAuth implementation (authenticate user)
- [x] List user's Discord servers and channels
- [x] Subscribe/unsubscribe from channels
- [x] Store Discord channel IDs in database
- [x] Display subscribed channels on dashboard
- [x] Handle Discord API errors gracefully
- [x] Refresh Discord token when needed
- [x] Settings page to manage channels

**Database**:
- DiscordAccount (accessToken, refreshToken, discordId, username)
- ChannelSubscription (discordChannelId, channelName, enabled)

**API Endpoints**:
- GET /api/auth/discord (OAuth start)
- GET /api/auth/discord/callback (OAuth callback)
- GET /api/discord/channels (list channels)
- POST /api/discord/channels (subscribe)
- DELETE /api/discord/channels/:id (unsubscribe)

**Components**:
- DiscordConnectButton
- ChannelList (show subscribed channels)
- ChannelSelector (modal to add channels)
- SettingsPage (manage connections)

**Testing**:
- OAuth flow → token stored
- List channels → API returns data
- Subscribe channel → stored in DB
- Unsubscribe → removed from DB
- Error handling → graceful fallback

---

### Story 3: Trade Signal Parser (8 pts)

**Description**: Parse Discord messages and extract trade data.

**Acceptance Criteria**:
- [x] Regex parser for entry signals
- [x] Regex parser for exit signals
- [x] Extract: ticker, strike, expiration, entry price, quantity, strategy
- [x] Handle message variations and typos (flexible)
- [x] Store raw message for audit trail
- [x] Flag unparseable messages
- [x] Validate extracted data (positive qty, valid ticker format)
- [x] Support CALL and PUT options

**Algorithm**:
```
Entry: $TICKER DATE STRIKE CALL/PUT PRICE STRATEGY QUANTITY CONTRACTS
Exit: $TICKER 🏠 STRIKE DATE CALL/PUT QUANTITY ENTRY ➡️ EXIT 💸 RESULT
```

**API Endpoint**:
- POST /api/trades/parse (test parser)

**Functions**:
- parseEntry(message) → { ticker, expirationDate, strikePrice, optionType, entryPrice, strategy, quantity }
- parseExit(message) → { ticker, strikePrice, expirationDate, exitPrice, exitResult }
- validateTrade(trade) → boolean

**Testing**:
- Valid entry message → correct fields extracted
- Valid exit message → matches entry
- Invalid message → returns null
- Variations (typos, spacing) → still parsed
- Edge cases (special characters) → handled

---

### Story 4: Dashboard & Trade Tracking (8 pts)

**Description**: Display open/closed trades with paper/live mode toggle.

**Acceptance Criteria**:
- [x] Dashboard home page
- [x] Mode toggle (PAPER / LIVE)
- [x] Open trades table (entries without exits)
- [x] Closed trades table (entries with exits, show P&L)
- [x] Summary cards (active count, total P&L, win rate)
- [x] Trade detail page (view entry/exit/P&L)
- [x] Responsive design (mobile, tablet, desktop)
- [x] Loading states & error boundaries

**Database**:
- Trade (ticker, entry price, quantity, mode, status)
- TradeExit (exit price, P&L calculation)

**API Endpoints**:
- GET /api/trades (list, filter by mode)
- GET /api/trades/:id (detail)
- POST /api/trades (create from Discord parser)
- PATCH /api/trades/:id (update mode)

**Components**:
- Dashboard page (layout + cards)
- TradeTable (entries, exits, P&L)
- TradeDetail page (full trade info)
- SummaryCards (count, P&L, win rate)

**Pages**:
- /dashboard (home)
- /dashboard/trades (all trades)
- /dashboard/trades/:id (detail)

**Testing**:
- Switch mode → tables update
- View trade detail → shows entry/exit
- P&L calculation correct
- Responsive on mobile
- Error handling on API failure

---

### Story 5: Settings & Alpaca Setup (8 pts)

**Description**: Users manage Discord/Alpaca credentials and preferences.

**Acceptance Criteria**:
- [x] Settings page layout
- [x] Discord account display & disconnect
- [x] Alpaca API key input (encrypted storage)
- [x] Test Alpaca connection
- [x] Update subscription tier info
- [x] Account info (email, name, created date)
- [x] Paper vs Live mode selection
- [x] Error handling for invalid credentials

**Database**:
- AlpacaCredential (apiKey, apiSecret encrypted, mode: paper/live)

**API Endpoints**:
- GET /api/settings (user info)
- PATCH /api/settings (update settings)
- POST /api/alpaca/credentials (update API keys)
- GET /api/alpaca/verify (test connection)
- POST /api/discord/disconnect

**Components**:
- SettingsPage
- DiscordSection (display connected account, disconnect button)
- AlpacaSection (API key input, test button, mode selector)
- AccountSection (email, name, subscription tier)

**Pages**:
- /dashboard/settings

**Testing**:
- Valid Alpaca key → connection verified
- Invalid key → error shown
- Keys stored encrypted
- Disconnect Discord → credentials removed
- Subscription tier displays correctly

---

## Technical Requirements

### All Stories
- **TypeScript**: Strict mode, full type coverage
- **Forms**: react-hook-form + Zod validation
- **Database**: Prisma with transactions where needed
- **API**: RESTful endpoints with error handling
- **Auth**: JWT with refresh token rotation
- **Security**: 
  - Passwords hashed (bcryptjs)
  - Credentials encrypted (AES-256)
  - RBAC enforcement
  - Rate limiting ready
- **Testing**: >80% coverage (unit + integration)
- **Styling**: Tailwind CSS, responsive
- **Performance**: <500ms API response

---

## Definition of Done

For each story:
- ✅ All acceptance criteria met
- ✅ Code reviewed (no lint/type errors)
- ✅ Tests passing (>80% coverage)
- ✅ Components responsive (mobile/desktop)
- ✅ Error handling implemented
- ✅ Documentation updated
- ✅ Deployed to staging
- ✅ No breaking changes

---

## Database Seeding (Sample Data)

After completing all stories, seed:
- 3 test users (owner, subscriber, subscriber)
- 5 Discord channels
- 10 sample trades (5 PAPER, 5 LIVE)
- 8 trade exits (with P&L)
- Exit strategies (3 examples)

---

## Testing Strategy

### Unit Tests
- Auth (register, login, refresh)
- Parser (entry, exit, validation)
- P&L calculation
- Validators (Zod schemas)

### Integration Tests
- User flow: Register → Connect Discord → View Dashboard
- Trade flow: Parse entry → Create trade → Parse exit → View P&L
- Settings flow: Update Alpaca credentials → Test connection

### E2E Tests (Manual)
- Full signup flow
- Discord OAuth flow
- Trade creation and exit
- Settings updates

---

## Deployment Checklist

- [ ] GitHub repo connected to Vercel
- [ ] Environment variables set in Vercel
- [ ] Database migrations tested
- [ ] All tests passing
- [ ] No console errors
- [ ] Mobile responsive verified
- [ ] Performance acceptable

---

## Success Criteria

✅ **MVP Complete When**:
- All 5 stories done
- >80% test coverage
- No lint/type errors
- Deployed to staging
- Ready for user testing

---

## Implementation Order

1. **Story 1**: Auth (foundation)
2. **Story 2**: Discord (data source)
3. **Story 3**: Parser (signal extraction)
4. **Story 4**: Dashboard (UI)
5. **Story 5**: Settings (config)

---

## Notes

- **Parser Accuracy**: Regex-based for MVP; LLM fallback in Phase 2
- **Alpaca Integration**: Credentials stored only; trading API calls in Phase 2
- **Real-time**: Polling based; webhooks in Phase 2
- **Mobile**: Responsive design; native app in Phase 3

---

**Ready to build?** Spawn builder agent and get started! 🚀

*Last Updated: March 5, 2026*
