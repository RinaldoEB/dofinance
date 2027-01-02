# Dofinance 💸💰🪙 — Personal Finance Management Application

A modern personal finance management application for users in Indonesia. Track income, expenses, categories, budgets, and financial reports with a clean, responsive interface.

**Currency:** Indonesian Rupiah (IDR / Rp)  
**Locale:** id-ID  
**Timezone:** Asia/Jakarta

## Project Overview

DoFinance is a personal finance management application that helps users track income, expenses, categories, budgets, and financial reports. The application has been migrated from a legacy Node.js/Express/MySQL stack to a serverless architecture on Cloudflare: **Cloudflare Workers** for the API, **Cloudflare D1** (SQLite-based) for the database, and **Cloudflare Pages** for frontend hosting. No external MySQL hosting, no Railway/Render, and no Hyperdrive are used in production.

## Features

- **Authentication:** User registration and login with JWT-based sessions; password hashing with bcryptjs; protected routes; user data isolation
- **Dashboard:** Balance, income and expense totals; income vs expense charts; recent transactions
- **Transactions:** Add, edit, delete income/expense transactions with categories, dates, and descriptions; pagination and filtering
- **Categories:** Default system categories (income & expense) plus user-created custom categories with colors and icons; default categories are read-only
- **Budgets:** Custom date-range budgets per category; utilization tracking; over-budget warnings (>= 80%)
- **Reports:** Category breakdown, monthly trends (last 6 months), income vs expense comparison
- **Localization:** Indonesian Rupiah (IDR) currency formatting, `dd/MM/yyyy` dates, Asia/Jakarta timezone, Indonesian language UI
- **Multi-user isolation:** Every query enforces `user_id` ownership so users only see their own data

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite, JavaScript, Tailwind CSS, React Router, Axios, Chart.js, lucide-react |
| Backend | Cloudflare Workers + Hono framework |
| Database | Cloudflare D1 (SQLite-based) |
| Authentication | JWT (HS256 via `jose`) + bcryptjs password hashing |
| Frontend Hosting | Cloudflare Pages |
| API Hosting | Cloudflare Workers |

### Key Libraries

**Frontend** (`frontend/package.json`):
- `react` ^18.2.0, `react-dom` ^18.2.0
- `react-router-dom` ^6.22.0
- `axios` ^1.6.7
- `chart.js` ^4.4.1, `react-chartjs-2` ^5.2.0
- `lucide-react` ^0.344.0
- `tailwindcss` ^3.4.1
- `vite` ^5.1.0
- `wrangler` ^4.177.0 (Pages deployment)

**Backend/Worker** (`worker/package.json`):
- `hono` ^4.4.0
- `bcryptjs` ^2.4.3
- `jose` ^5.2.0
- `wrangler` ^4.177.0 (development)

## System Architecture

The application consists of three Cloudflare services:

1. **Cloudflare Pages** (frontend) — Serves the React SPA at `https://dofinance.rinaldoedbm.workers.dev`. A Pages Function (`frontend/functions/[[path]].js`) provides SPA fallback for client-side routes (`/login`, `/register`, `/dashboard`, etc.) and serves static assets with correct MIME types.

2. **Cloudflare Workers** (API) — A Hono application at `https://dofinance-api.rinaldoedbm.workers.dev` that handles all `/api/*` routes. The Worker binds to the D1 database via `c.env.DB` and reads secrets (`JWT_SECRET`) from Cloudflare environment variables.

3. **Cloudflare D1** (database) — SQLite-based relational database bound to the Worker as `DB`. Schema is defined in D1 migrations (`worker/migrations/`).

**Request flow:**

```
Browser → Cloudflare Pages (frontend) → API calls → Cloudflare Workers (API) → Cloudflare D1 (database)
```

The frontend proxies `/api` to the local Worker during development (`vite.config.js`) and calls the production API URL directly in production (`.env.production`).

## Project Structure

```
dofinance/
├── README.md                      # This file
├── MEMORY.md                      # Project memory (implementation status, decisions)
├── backend/                       # Legacy Express/MySQL backend (reference only — not used in production)
│   ├── server.js                  # Legacy Express entry point
│   ├── src/
│   │   ├── app.js                 # Legacy Express app
│   │   ├── config/db.js           # Legacy MySQL connection
│   │   ├── controllers/           # Legacy controllers
│   │   ├── middleware/            # Legacy auth middleware
│   │   ├── models/                # Legacy MySQL models
│   │   └── routes/                # Legacy route definitions
│   ├── database/schema.sql        # Legacy MySQL schema
│   ├── scripts/seed.js            # Legacy seed script
│   ├── .env.example               # Legacy env example
│   └── package.json               # Legacy dependencies
├── docs/
│   ├── REQUIREMENTS.md            # Original requirements document
│   ├── DATABASE.md                # Legacy MySQL database schema doc
│   └── API.md                     # Legacy API reference
├── frontend/                      # React + Vite SPA (deployed to Cloudflare Pages)
│   ├── src/
│   │   ├── App.jsx                # React Router configuration
│   │   ├── main.jsx               # React entry point
│   │   ├── index.js               # Worker proxy entry (serves Pages deployment)
│   │   ├── components/            # Layout, Navbar, Sidebar, ProtectedRoute, Modal
│   │   ├── contexts/              # AuthContext
│   │   ├── pages/                 # Dashboard, Transactions, Categories, Budgets, Reports, Login, Register
│   │   ├── services/              # api.js (Axios client)
│   │   └── utils/                 # formatCurrency, formatDate
│   ├── functions/
│   │   └── [[path]].js            # Pages Function: SPA fallback + static asset serving
│   ├── index.html                 # SPA entry HTML
│   ├── vite.config.js             # Vite config (dev proxy to local Worker)
│   ├── tailwind.config.js         # Tailwind config
│   ├── postcss.config.js          # PostCSS config
│   ├── wrangler.jsonc             # Pages/Wrangler config
│   ├── .env.example               # Frontend env example
│   ├── .env.production            # Production API URL
│   └── package.json               # Frontend dependencies
├── worker/                        # Cloudflare Workers API (deployed to Cloudflare Workers)
│   ├── src/
│   │   ├── index.js               # Hono app entry point (CORS, routes, health check)
│   │   ├── db.js                  # D1 query helpers (all/get/run)
│   │   ├── middleware/auth.js     # JWT verification middleware
│   │   ├── controllers/           # auth, transaction, category, budget controllers
│   │   ├── models/                # User, Transaction, Category, Budget data models
│   │   └── routes/                # authRoutes, transactionRoutes, categoryRoutes, budgetRoutes
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql   # D1 schema: users, categories, transactions, budgets
│   │   └── 0002_seed_default_categories.sql  # 14 default categories
│   ├── wrangler.toml              # Worker config (D1 binding, vars)
│   ├── .dev.vars.example          # Local dev env example
│   └── package.json               # Worker dependencies
```

## Database

Production data is stored in **Cloudflare D1** (SQLite-based). The legacy `backend/database/schema.sql` (MySQL) is retained only as a historical reference.

### Tables

| Table | Description |
|-------|-------------|
| `users` | User accounts (id, name, email, hashed password, currency, timestamps) |
| `categories` | Income/expense categories. `user_id IS NULL` = system default visible to all users |
| `transactions` | Income/expense transactions with `user_id` ownership for data isolation |
| `budgets` | Date-range budgets per category with `user_id` ownership |

### Default Categories (14 total)

**Income (5):** Gaji, Freelance, Bonus, Investasi, Lainnya (Pemasukan)  
**Expense (9):** Makanan & Minuman, Transportasi, Perumahan, Listrik Air & Internet, Belanja, Kesehatan, Hiburan, Pendidikan, Lainnya (Pengeluaran)

### Migrations

Applied via `wrangler d1 migrations apply`:
- `0001_initial_schema.sql` — Creates all 4 tables with foreign keys and 7 indexes
- `0002_seed_default_categories.sql` — Seeds the 14 default categories

## Getting Started

### Prerequisites

- Node.js v20+
- npm
- A Cloudflare account with Workers, Pages, and D1 enabled
- `wrangler` CLI (`npm install -g wrangler` or use `npx wrangler`)
- Cloudflare authentication (`npx wrangler login`)

### Local Development

**1. Clone and install dependencies:**

```bash
cd dofinance

# Install worker dependencies
cd worker && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

**2. Configure the Worker (local dev):**

```bash
cd worker
cp .dev.vars.example .dev.vars
# Edit .dev.vars — set FRONTEND_URL=http://localhost:5173 and JWT_EXPIRES_IN=7d
# Set JWT_SECRET via wrangler (not in .dev.vars):
npx wrangler secret put JWT_SECRET
```

**3. Set up the local D1 database:**

```bash
cd worker

# Create a local D1 database
npx wrangler d1 create dofinance-local

# Apply migrations to the local database
npx wrangler d1 migrations apply dofinance-local --local
```

**4. Start the Worker (API):**

```bash
cd worker
npm run dev          # Runs on http://127.0.0.1:8787
```

**5. Start the frontend:**

```bash
cd frontend
npm run dev          # Runs on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://127.0.0.1:8787`.

### Production Deployment

```bash
# Deploy the Worker API (from worker/ directory)
cd worker
npm run deploy       # wrangler deploy

# Deploy the frontend to Cloudflare Pages (from frontend/ directory)
cd ../frontend
npm run deploy       # wrangler pages deploy dist --project-name dofinance --branch main
```

**Production URLs:**
- Frontend: https://dofinance.rinaldoedbm.workers.dev
- API: https://dofinance-api.rinaldoedbm.workers.dev
- Cloudflare Pages: https://dofinance.pages.dev

## Environment Configuration

### Worker (`worker/wrangler.toml`)

```toml
[vars]
FRONTEND_URL = "https://dofinance.rinaldoedbm.workers.dev"
JWT_EXPIRES_IN = "7d"

[[d1_databases]]
binding = "DB"
database_name = "dofinance"
database_id = "<your-d1-database-id>"
```

**Secrets** (set via `wrangler secret put`, never committed):
- `JWT_SECRET` — Secret key for JWT sign/verify

### Local Development (`worker/.dev.vars`)

```env
FRONTEND_URL=http://localhost:5173
JWT_EXPIRES_IN=7d
```

Set `JWT_SECRET` separately: `wrangler secret put JWT_SECRET`

### Frontend (`.env.production`)

```env
VITE_API_BASE_URL=https://dofinance-api.rinaldoedbm.workers.dev/api
```

### Frontend local development (`.env`)

```env
VITE_API_BASE_URL=/api
```

**Never commit** `.env`, `.dev.vars`, or any file containing actual secrets. Only `.env.example` files are tracked.

## API Documentation

All API endpoints are under `/api`. All endpoints except auth (register/login) require a valid JWT Bearer token.

### Health

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/health` | Health check | No |

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| GET | `/api/auth/me` | Get current user profile | Yes |

### Transactions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/transactions` | List transactions (paginated, filterable) | Yes |
| POST | `/api/transactions` | Create a transaction | Yes |
| GET | `/api/transactions/summary` | Income/expense summary | Yes |
| GET | `/api/transactions/by-category` | Spending by category | Yes |
| GET | `/api/transactions/monthly-trends` | Monthly income/expense trends | Yes |
| PUT | `/api/transactions/:id` | Update a transaction | Yes |
| DELETE | `/api/transactions/:id` | Delete a transaction | Yes |

### Categories

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/categories` | List categories (user + defaults) | Yes |
| POST | `/api/categories` | Create a custom category | Yes |
| PUT | `/api/categories/:id` | Update a category (not defaults) | Yes |
| DELETE | `/api/categories/:id` | Delete a category (not defaults) | Yes |

### Budgets

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/budgets` | List budgets | Yes |
| POST | `/api/budgets` | Create a budget | Yes |
| PUT | `/api/budgets/:id` | Update a budget | Yes |
| DELETE | `/api/budgets/:id` | Delete a budget | Yes |
| GET | `/api/budgets/utilization` | Budget utilization with over-budget warnings | Yes |

### Authentication header

```
Authorization: Bearer <jwt-token>
```

## Production Deployment Architecture

- **Frontend:** Cloudflare Pages at `https://dofinance.rinaldoedbm.workers.dev`
  - Deployed via `wrangler pages deploy` from `frontend/dist/`
  - SPA fallback handled by `frontend/functions/[[path]].js`
- **API:** Cloudflare Workers at `https://dofinance-api.rinaldoedbm.workers.dev`
  - Deployed via `wrangler deploy` from `worker/`
  - Hono framework with CORS configured for the production frontend origin
- **Database:** Cloudflare D1 (SQLite)
  - Database ID: `e6e7b636-334f-4657-abd3-7519e81a0009`
  - Bound to Worker as `DB` via `[[d1_databases]]` in `wrangler.toml`

## Security

- **Password hashing:** bcryptjs with salt rounds = 10
- **JWT authentication:** HS256 via the `jose` library (Workers-compatible, Web Crypto-based)
- **Token expiration:** 7 days (configurable via `JWT_EXPIRES_IN`)
- **CORS:** Configured to allow only `http://localhost:5173` (dev) and `https://dofinance.rinaldoedbm.workers.dev` (production). No wildcard origins.
- **User data isolation:** Every database query filters by `user_id`; users cannot access other users' transactions, categories, or budgets
- **Default categories:** System default categories (`user_id IS NULL`) are read-only — users cannot edit or delete them
- **Secure headers:** `hono/secure-headers` middleware applied to all responses
- **Secrets:** `JWT_SECRET` stored as a Cloudflare Worker secret, never in source control

## Project Status

| Area | Status |
|------|--------|
| Authentication (register/login/me) | ✅ Implemented |
| Transactions (CRUD, summary, by-category, monthly-trends) | ✅ Implemented |
| Categories (CRUD, default protection) | ✅ Implemented |
| Budgets (CRUD, utilization) | ✅ Implemented |
| Frontend SPA routing (client-side, refresh-safe) | ✅ Implemented |
| Production deployment (Pages + Workers + D1) | ✅ Deployed |
| Legacy Express/MySQL backend | ⚠️ Retained as reference only |

## License

MIT