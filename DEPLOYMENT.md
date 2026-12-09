# Deployment

| Part | Platform | URL |
|---|---|---|
| Database | Neon (PostgreSQL, Singapore) | private |
| API (`api/`) | Render, free web service | https://pipwise-api.onrender.com |
| Frontend (`client/`) | Vercel, hobby plan | https://pipwise-puce.vercel.app |

Order matters: database, then API, then frontend, then connect them with CORS.

## 1. Database (Neon)
1. Create a project and copy the **direct** connection string (host without `-pooler`), ending in `?sslmode=require`.
2. Apply migrations and seed from a local terminal, with the string set only for that window:
   ```
   $env:DATABASE_URL="<neon string>"
   npx prisma migrate deploy
   node prisma/seed.js
   ```
3. Confirm in Neon's SQL Editor that `User`, `Pair`, `Order` and `_prisma_migrations` exist.

## 2. API (Render)
- Root directory: `api`
- Build command: `npm install --include=dev && npx prisma generate && npm run build`
- Start command: `npx prisma migrate deploy && node dist/main.js`
- Environment variables: `DATABASE_URL`, `JWT_SECRET`, `NODE_VERSION=22`, and `FRONTEND_URL` (set after the frontend exists)
- Check: `/` returns `{"app":"PipWise API","status":"ok",...}` and `/market` returns five pairs.

## 3. Frontend (Vercel)
- Root directory: `client`, preset Vite
- Environment variable: `VITE_API_URL` = the Render URL, **without a trailing slash**
- `client/vercel.json` rewrites all paths to `index.html`, so refreshing a deep link does not 404.

## 4. Connect them (CORS)
Set `FRONTEND_URL` on Render to the exact Vercel address (no trailing slash). The API only accepts browser requests from that origin. Render redeploys automatically.

## 5. Verify
Register a new account on the live site, open a trade, close it, then check History and the Risk Coach. Try 50 lots at leverage 1 to confirm the margin error.

## Problems we hit and how we fixed them
| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | `Error: (0 , CSe.isError) is not a function` when running `prisma init` | Node 26 removed a function Prisma 5 relies on | Installed Node 22 LTS |
| 2 | TypeScript errors: `Cannot find name 'process'`, `rootDir` warnings | Editor TypeScript stricter than the project's; node types not loaded | Added `rootDir` and `types: ["node"]` to `tsconfig.json` |
| 3 | `Property 'pair' does not exist on PrismaService` | Prisma Client was generated before the new tables existed | Ran `prisma migrate dev`, which regenerates the client |
| 4 | Server crashed with `TS5083: Cannot read tsconfig.json` | Switched Git branches while the dev server was running | Stop the server before switching branches |
| 5 | e2e test: `This expression is not callable` | `import * as request from 'supertest'` is incompatible with newer typings | Used `import request from 'supertest'` |
| 6 | Production `P1001: Can't reach database server` | Neon's free database was asleep and Prisma timed out | Woke it with a query and added `connect_timeout=30` |
| 7 | Production `P3005: The database schema is not empty` | Neon's project came with a sample table | Dropped and recreated the empty `public` schema, then migrated |
| 8 | Render build command became `yarnpm install ...` | Render pre-filled `yarn`; our text was appended | Replaced the whole command with `npm install --include=dev && ...` |
| 9 | Risk of `//` in API URLs | `VITE_API_URL` was entered with a trailing slash | Removed the slash before deploying |
| 10 | Browser CORS errors on the live site | API did not yet know the Vercel origin | Set `FRONTEND_URL` on Render to the exact Vercel address |
| 11 | Extra Git repo created one folder too high | `git init` run in the wrong directory | Deleted the stray `.git` and created branches in the real repo |

## Notes
- The free Render service sleeps when idle, so the first request can take 30-60 seconds.
- The Render service is linked to the public repository URL, so redeploys are manual (Manual Deploy) unless GitHub is connected.
- The Vercel project sits under a teammate's account.
- Secrets live only in Render and Vercel environment settings. `.env` is git-ignored and `.env.example` holds placeholders.
