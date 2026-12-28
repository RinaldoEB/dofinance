# Database Schema — Personal Finance Management (MySQL)

## Design Principles
- Single aggregate balance per user (computed, not stored)
- Single currency (IDR)
- Categories can be system defaults (user_id = NULL) or user-created
- Multiple budgets per category allowed with custom date ranges
- Overlapping budget limits stack

## Tables

### 1. users
Stores registered users.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | |
| name | VARCHAR(100) | NOT NULL | User's full name |
| email | VARCHAR(150) | NOT NULL, UNIQUE | Login email |
| password | VARCHAR(255) | NOT NULL | bcrypt hash |
| currency | VARCHAR(3) | NOT NULL, DEFAULT 'IDR' | Currency code |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | |

### 2. categories
Income and expense categories. `user_id = NULL` means system default.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | |
| user_id | INT | FK → users.id, NULLABLE | NULL = system default |
| name | VARCHAR(100) | NOT NULL | Category name |
| type | ENUM('income','expense') | NOT NULL | Category type |
| color | VARCHAR(20) | DEFAULT '#3B82F6' | Hex color |
| icon | VARCHAR(50) | DEFAULT 'wallet' | Icon name |
| is_default | BOOLEAN | DEFAULT FALSE | System default flag |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | |

### 3. transactions
Financial transactions (income and expense).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | |
| user_id | INT | FK → users.id | Owner |
| category_id | INT | FK → categories.id, NULLABLE | Assigned category |
| type | ENUM('income','expense') | NOT NULL | Transaction type |
| amount | DECIMAL(15,2) | NOT NULL | Amount in IDR (minor unit stored as decimal) |
| description | TEXT | NULLABLE | Notes |
| transaction_date | DATE | NOT NULL | Date of transaction |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | |

### 4. budgets
Spending limits per category over custom date ranges.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | |
| user_id | INT | FK → users.id | Owner |
| category_id | INT | FK → categories.id | Category |
| amount | DECIMAL(15,2) | NOT NULL | Budget limit in IDR |
| start_date | DATE | NOT NULL | Budget period start |
| end_date | DATE | NOT NULL | Budget period end |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | |

## Indexes

| Table | Index | Columns | Reason |
|-------|-------|---------|--------|
| users | UNIQUE | email | Login lookup |
| categories | INDEX | user_id | User's categories |
| categories | INDEX | type | Filter by income/expense |
| transactions | INDEX | user_id | User's transactions |
| transactions | INDEX | user_id, transaction_date | Date-range queries |
| transactions | INDEX | category_id | Category transactions |
| budgets | INDEX | user_id | User's budgets |
| budgets | INDEX | category_id | Category budgets |

## Foreign Keys

- categories.user_id → users.id (ON DELETE CASCADE)
- transactions.user_id → users.id (ON DELETE CASCADE)
- transactions.category_id → categories.id (ON DELETE SET NULL)
- budgets.user_id → users.id (ON DELETE CASCADE)
- budgets.category_id → categories.id (ON DELETE CASCADE)

## Seed Data — Default Categories

### Income
| name | type | color | icon |
|------|------|-------|------|
| Gaji | income | #10B981 | arrow-up |
| Freelance | income | #10B981 | briefcase |
| Bonus | income | #10B981 | gift |
| Investasi | income | #10B981 | trending-up |
| Lainnya (Pemasukan) | income | #10B981 | plus |

### Expense
| name | type | color | icon |
|------|------|-------|------|
| Makanan & Minuman | expense | #EF4444 | shopping-bag |
| Transportasi | expense | #EF4444 | car |
| Perumahan | expense | #EF4444 | home |
| Listrik, Air & Internet | expense | #EF4444 | plug |
| Belanja | expense | #EF4444 | tag |
| Kesehatan | expense | #EF4444 | heart |
| Hiburan | expense | #EF4444 | film |
| Pendidikan | expense | #EF4444 | book |
| Lainnya (Pengeluaran) | expense | #EF4444 | plus |

## Sample SQL (for reference)

```sql
CREATE DATABASE IF NOT EXISTS dofinance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dofinance;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'IDR',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ... (see full schema above)
```

## Balance Calculation
Balance is computed on demand:

```sql
SELECT
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS balance
FROM transactions
WHERE user_id = ?;
```

## Budget Utilization
For a category over a date range, sum all budget limits whose periods overlap the query range, then compare against actual spending:

```sql
-- Total budget limit for a category overlapping [start, end]
SELECT COALESCE(SUM(amount), 0) AS total_limit
FROM budgets
WHERE user_id = ?
  AND category_id = ?
  AND start_date <= ?
  AND end_date >= ?;
```