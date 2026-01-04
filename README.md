# Budget Tracker (React + Express + Prisma)

## Phase 1: Project structure
- `backend/`: Node.js + Express API with Prisma (SQLite by default, Postgres via env).
- `frontend/`: React (Vite) single-page app with charts and auth.
- `.env.example` files in each package show required variables.

## Phase 2: Backend APIs + database
Tech: Express, Prisma, JWT, Zod, bcrypt, Helmet, CORS.

### Environment
Copy `backend/.env.example` to `backend/.env` and set:
- `DATABASE_PROVIDER` (`sqlite` or `postgresql`)
- `DATABASE_URL` (`file:./dev.db` for SQLite or `postgresql://user:pass@host:port/db`)
- `JWT_SECRET`, `PORT`, `CLIENT_ORIGIN`

### Install + migrate
```bash
cd backend
npm install
npx prisma migrate dev --name init   # creates tables + Prisma client
npm run dev                          # starts on http://localhost:4000
```

### API surface (prefix `/api`)
- `POST /auth/signup {email,password,name?}` → `{token,user}`
- `POST /auth/login {email,password}` → `{token,user}`
- `GET /auth/me` (Bearer) → `{user}`
- `GET /transactions?type=INCOME|EXPENSE&from=ISO&to=ISO`
- `POST /transactions {amount:number,category,type,occurredAt,note?}`
- `PUT /transactions/:id` (partial body)
- `DELETE /transactions/:id`
- `GET /goals`
- `POST /goals {name,targetAmount,deadline?,currentAmount?}`
- `PUT /goals/:id` (partial body)
- `DELETE /goals/:id`
- `GET /analytics/summary?period=weekly|monthly|yearly` → totals + grouped spend/income
- `GET /analytics/prediction` → simple linear-regression monthly spend forecast (optional ML feature)

## Phase 3: Frontend components
Tech: React + Vite, React Query, React Router, Chart.js (via react-chartjs-2), Axios.

### Environment
Copy `frontend/.env.example` to `frontend/.env` and point `VITE_API_URL` at the backend (default `http://localhost:4000/api`).

### Run
```bash
cd frontend
npm install
npm run dev           # http://localhost:5173
```

Pages:
- Auth (login/signup) with JWT storage.
- Dashboard with metrics, line chart (weekly/monthly/yearly), transaction entry table, goals widget, ML prediction callout.

## Phase 4: Integration
- CORS is pre-configured; set `CLIENT_ORIGIN` to the frontend origin.
- Frontend uses Axios interceptor to send `Authorization: Bearer <token>` when present.
- Update `VITE_API_URL` if deploying backend elsewhere.

## Phase 5: Deployment

### Vercel (frontend + serverless API)
Already configured via `vercel.json`:
- `/api/*` served by `api/index.js` (wraps the Express app).
- Static frontend built from `frontend/package.json` (output `frontend/dist`).

Steps:
1) Set env vars in Vercel Project Settings → Environment Variables (Production + Preview):
   - `DATABASE_PROVIDER=postgresql`
   - `DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB`
   - `JWT_SECRET=<strong-secret>`
   - `CLIENT_ORIGIN=https://<your-vercel-domain>`
   - `VITE_API_URL=https://<your-vercel-domain>/api`
2) Push to GitHub, connect the repo in Vercel, and deploy. The `vercel-build` script generates the Prisma client for the serverless function; the frontend build runs via `npm run build` inside `frontend/`.

Notes:
- Use a hosted Postgres (Neon/Supabase/RDS) for `DATABASE_URL`; SQLite is not suited for serverless.
- The API runs as Vercel serverless; connection pooling is handled by Prisma's Data Proxy-compatible clients if enabled.

### Firebase + Cloud Run (alternative)
If you prefer separating frontend/backend:
1) Backend on Cloud Run (containerized `backend/Dockerfile`), with `DATABASE_PROVIDER=postgresql`.
2) Frontend on Firebase Hosting from `frontend/dist`, setting `VITE_API_URL` to the Cloud Run URL.

## Local quickstart
```bash
# Backend
cd backend && cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev

# Frontend (new terminal)
cd frontend && cp .env.example .env
npm install
npm run dev
```
Visit `http://localhost:5173`, sign up, add income/expenses/goals, and view charts + prediction.
