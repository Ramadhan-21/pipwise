# Contributions

Both of us used an AI assistant (Claude) during this project, as the course encouraged. Each entry below says what we personally did and where AI helped.

## Ramadhan-21 - Team Lead, Backend, Frontend and Deployment

**What I built or did**
- Created the repository, the branch protection ruleset and the pull request workflow (PRs #1 to #6)
- Designed the database with Prisma (User, Pair, Order), wrote the migrations and the seed script
- Auth module: register, login, `/auth/me`, JWT, and the role guard for admin routes
- Market price engine, orders with the margin check and P&L calculation, and the admin routes
- **Risk Coach** (our advanced feature): rules, scoring and the API endpoint
- Tests: 9 unit tests (P&L, margin, Risk Coach, mocked Prisma) and 4 e2e tests (role guards and validation)
- React frontend: login and register, live market, trade ticket, positions, history and the Risk Coach page
- Deployment: Neon database, Render API, Vercel frontend, the CORS setup, and DEPLOYMENT.md
- README, screenshots and this file
- Tested the live site end to end (register, trade, close, history, Risk Coach, margin error)

**How AI helped**
Claude explained concepts step by step and drafted code and documents. I created each file, ran the code locally and on the live site, and fixed the problems that came up along the way (all listed in DEPLOYMENT.md). I decided what to include, for example dropping the watchlist to protect the schedule, and I can explain how each module works.

## Amy-ChN07 - Code Review

**What I did**
- Joined the repository as a collaborator and reviewed pull requests #2, #3, #4 and #6, leaving comments on specific lines of code and submitting approvals through GitHub.
- PR #2 (setup): approved, noting the `ValidationPipe` whitelist setting and that secrets stay out of git with a safe `.env.example`.
- PR #3 (auth): commented on the bcrypt password hashing, on the identical error message for a wrong email or a wrong password, and on the `RolesGuard`, and suggested adding rate limiting on login as a future improvement.
- PR #4 (trading): commented on the margin and P&L logic and suggested a short note that the margin formula assumes a USD quote currency.
- PR #6 (frontend): commented on the clear API error messages and live P&L, suggested more spacing between the Balance pill and the Log out button on phones, and spotted that `client/env.example` was missing its leading dot. That was fixed to `.env.example` in the documentation pull request.
- Reviewing the code and giving feedback helped the team improve the project and gave an independent check on the main modules.

**How AI helped me**
AI suggested the wording of my comments and which files to look at. I posted the comments on the matching lines in GitHub and submitted the reviews myself.

**Limits of my contribution**
Ramadhan-21 did the live-site testing, because my network could not reach the Vercel address. I did not write application code.
