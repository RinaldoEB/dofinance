# API Reference — Dofinance Backend

Base URL: `http://localhost:5000/api`

All endpoints (except auth) require a JWT Bearer token in the `Authorization` header.

## Authentication

### POST /auth/register
Register a new user.

**Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | User's full name |
| email | string | Yes | Unique email address |
| password | string | Yes | Min 6 characters |

**Response:** `{ success, token, user: { id, name, email } }`

### POST /auth/login
Login with email and password.

**Body:**
| Field | Type | Required |
|-------|------|----------|
| email | string | Yes |
| password | string | Yes |

**Response:** `{ success, token, user: { id, name, email } }`

### GET /auth/me
Get current user profile. Requires auth.

**Response:** `{ success, user: { id, name, email, currency, created_at } }`

---

## Transactions

### GET /transactions
List user's transactions with pagination and filters.

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| page | int | Page number (default 1) |
| limit | int | Items per page (default 20, max 100) |
| startDate | string | ISO date filter (from) |
| endDate | string | ISO date filter (to) |
| type | string | `income` or `expense` |
| categoryId | int | Filter by category |

**Response:** `{ success, transactions: [...], pagination: {...} }`

### POST /transactions
Create a new transaction.

**Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| categoryId | int | Yes | Category ID |
| type | string | Yes | `income` or `expense` |
| amount | decimal | Yes | Amount in IDR |
| description | string | No | Notes |
| transactionDate | string | Yes | ISO date |

**Response:** `{ success, transaction: {...} }`

### PUT /transactions/:id
Update a transaction. Body fields are optional.

### DELETE /transactions/:id
Delete a transaction.

### GET /transactions/summary
Get income/expense/balance summary.

**Query params:** `startDate`, `endDate`

**Response:** `{ success, totalIncome, totalExpense, balance }`

### GET /transactions/by-category
Get spending/income grouped by category.

**Response:** `{ success, data: [{ id, name, type, color, icon, total, count }] }`

### GET /transactions/monthly-trends
Get monthly trends for the last 6 months.

**Query params:** `months` (default 6)

**Response:** `{ success, data: [{ month, type, total }] }`

---

## Categories

### GET /categories
List all categories (user's own + system defaults).

**Response:** `{ success, categories: [...] }`

### POST /categories
Create a custom category.

**Body:** `{ name, type, color, icon }`

### PUT /categories/:id
Update a category (user's own only; system defaults are read-only for edits).

### DELETE /categories/:id
Delete a custom category (system defaults cannot be deleted).

---

## Budgets

### GET /budgets
List all budgets for the user.

**Response:** `{ success, budgets: [...] }`

### POST /budgets
Create a budget.

**Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| categoryId | int | Yes | Category ID |
| amount | decimal | Yes | Budget limit in IDR |
| startDate | string | Yes | Period start date (ISO) |
| endDate | string | Yes | Period end date (ISO) |

### PUT /budgets/:id
Update a budget.

### DELETE /budgets/:id
Delete a budget.

### GET /budgets/utilization
Get budget utilization per category.

**Query params:** `startDate`, `endDate`

**Response:** `{ success, data: [{ category, totalLimit, totalSpent, remaining, utilization, exceeded, warning }] }`

**Note:** Overlapping budget limits for the same category stack (are summed).

---

## Error Responses

| Status | Meaning |
|--------|---------|
| 400 | Validation error |
| 401 | Unauthorized / invalid token |
| 403 | Forbidden (e.g., deleting default category) |
| 404 | Not found |
| 409 | Conflict (e.g., duplicate email) |
| 500 | Server error |

Error body: `{ success: false, message: string }`

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 5000 | Server port |
| DB_HOST | localhost | MySQL host |
| DB_PORT | 3306 | MySQL port |
| DB_USER | root | MySQL user |
| DB_PASSWORD | (empty) | MySQL password |
| DB_NAME | dofinance | Database name |
| JWT_SECRET | (required) | JWT signing secret |
| JWT_EXPIRES_IN | 7d | Token expiry |
| FRONTEND_URL | http://localhost:5173 | CORS origin |