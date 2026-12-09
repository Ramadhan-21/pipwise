# PipWise - Learn Forex Risk-Free

> **Simulation only. Not financial advice. No real money is used.**

| | |
|---|---|
| **Live app** | https://pipwise-puce.vercel.app |
| **Live API** | https://pipwise-api.onrender.com (try `/market`) |
| **Repository** | https://github.com/Ramadhan-21/pipwise |

The API runs on a free tier and sleeps when idle, so the first request can take 30-60 seconds to wake it.

![Login](docs/screenshots/01-login.png)

## The problem
Many young Kenyans lose their savings to unregulated forex brokers and online scams. Most of them never learned how leverage, margin and stop-losses work before risking real money.

## Our solution
PipWise is a risk-free forex trading simulator. Every trader starts with 10,000 in virtual money, trades realistic currency pairs (including USD/KES), and gets coached by the **Risk Coach** on the habits that blow up real accounts.

## UN Sustainable Development Goals
- **SDG 4 - Quality Education:** hands-on financial literacy. The Risk Coach explains *why* a trade was risky, not just that it lost.
- **SDG 8 - Decent Work and Economic Growth:** safe practice of digital-economy skills.
- **SDG 10 - Reduced Inequalities:** free access, with no capital required to learn.
- **SDG 1 - No Poverty:** helps protect household savings from avoidable losses.

## Features
- Register and log in with JWT authentication and two roles, `TRADER` and `ADMIN`
- Live market for five pairs (EUR/USD, GBP/USD, USD/JPY, USD/KES, AUD/USD) with search; prices update every 2 seconds
- Trade ticket: BUY or SELL, lot size, leverage (1-500), optional stop-loss
- **Margin check:** a trade is rejected if the account cannot afford it, counting margin already used by open trades
- **P&L calculation:** profit or loss is added to the balance when a trade closes; open trades show live P&L
- Trade history
- **Advanced feature - Risk Coach:** flags `NO_STOP_LOSS`, `OVER_LEVERAGE`, `OVERSIZED` and `REVENGE_TRADE`, gives each trade a lesson, and produces a 0-100 discipline score
- Admin routes (role-protected): add a currency pair, reset a trader's balance
- Responsive interface with light and dark themes

| Trade | Risk Coach |
|---|---|
| ![Trade](docs/screenshots/20-live-app.png) | ![Risk Coach](docs/screenshots/21-live-risk-coach.png) |

| Margin check | Mobile |
|---|---|
| ![Margin error](docs/screenshots/06-margin-error.png) | ![Mobile](docs/screenshots/07-mobile.png) |

More screenshots are in [`docs/screenshots`](docs/screenshots): registration, history, tests, database, deployment, pull requests and branch rules.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, plain CSS |
| Backend | NestJS 10, TypeScript, Passport JWT, class-validator |
| Database | PostgreSQL with Prisma 5 (migrations and seed) |
| Tests | Jest, Supertest |
| Hosting | Vercel (frontend), Render (API), Neon (database) |

## How it works
1. A price engine on the server moves each pair by a small random step every 2 seconds, anchored to a base price.
2. Opening a trade records the entry price and checks required margin = `price x lots x 100,000 / leverage` against free balance.
3. Closing a trade calculates P&L and updates the order and the balance in one database transaction.
4. The Risk Coach reviews closed trades and applies its rules.

## API
| Method | Route | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | public |
| GET | `/auth/me` | logged in |
| GET | `/market` | public |
| POST | `/orders` | logged in |
| POST | `/orders/:id/close` | logged in |
| GET | `/orders`, `/orders/coach/report` | logged in |
| POST | `/admin/pairs`, `/admin/users/:id/reset-balance` | ADMIN only |

## Run it locally
Requirements: **Node 22** (Node 26 breaks Prisma 5), PostgreSQL, Git.

```bash
git clone https://github.com/Ramadhan-21/pipwise.git
cd pipwise/api
cp .env.example .env        # then set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate deploy
node prisma/seed.js
npm run start:dev
```
In a second terminal:
```bash
cd pipwise/client
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev
```
The app opens at http://localhost:5173. Register an account to start trading.

## Tests
```bash
cd api
npm test            # 9 unit tests: P&L, margin, Risk Coach rules, margin check with mocked Prisma
npm run test:e2e    # 4 e2e tests: 401 without a token, 403 for a trader on admin routes, 201 for an admin, 400 for bad input
```
![Unit tests](docs/screenshots/09-unit-tests.png)
![E2E tests](docs/screenshots/10-e2e-tests.png)

## Team and workflow
Two-person team. We used feature branches and pull requests into `main`, with teammate review.
- **Ramadhan-21:** backend, database, tests, frontend, deployment
- **Amy-ChN07:** code review (reviewed and approved pull requests #2, #3, #4 and #6)

Individual details are in [CONTRIBUTIONS.md](CONTRIBUTIONS.md). Deployment steps and the problems we fixed are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Known limitations
- Prices are simulated, not live market data.
- The margin formula treats every pair as if the quote currency were USD, which is a simplification.
- Stop-loss and take-profit values are stored and coached on, but do not close trades automatically yet.
- A watchlist was planned and left out to protect the schedule.
- Free hosting tiers cause a slow first request after idle time.

## Ideas for next steps
Automatic stop-loss execution, a leaderboard, lessons mapped to each flag, and real daily rates from a public API.
