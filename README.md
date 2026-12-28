# Dofinance 💸💰🪙 — Personal Finance Management Application

A modern personal finance management application for users in Indonesia. Track income, expenses, categories, budgets, and financial reports with a clean, responsive interface.

**Currency:** Indonesian Rupiah (IDR / Rp)  
**Locale:** id-ID  
**Timezone:** Asia/Jakarta

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js + Vite, JavaScript, Tailwind CSS, React Router, Axios, Chart.js |
| Backend | Node.js, Express.js, REST API |
| Database | MySQL (mysql2 driver) |
| Authentication | JWT + bcrypt |

## Project Structure

```
dofinance/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, error handling
│   │   ├── models/          # Data models (User, Transaction, Category, Budget)
│   │   └── routes/          # API route definitions
│   ├── scripts/             # Seed scripts
│   ├── package.json
│   └── .env.example
├── frontend/                # React + Vite SPA
│   ├── src/
│   │   ├── components/      # Layout, Navbar, Sidebar, ProtectedRoute
│   │   ├── contexts/        # AuthContext
│   │   ├── pages/           # Dashboard, Transactions, Categories, Budgets, Reports, Login, Register
│   │   ├── services/        # API client (Axios)
│   │   └── utils/           # Currency & date formatting
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── REQUIREMENTS.md      # Requirements & assumptions
│   ├── DATABASE.md          # Database schema (MySQL)
│   └── API.md               # API reference
└── README.md
```

## Setup

### Prerequisites
- Node.js v20+
- MySQL server (local or remote)
- npm

### 1. Database (MySQL)

MySQL is not included in this repository. You need to install it separately.

#### Install MySQL
Download and install **MySQL Community Server** from https://dev.mysql.com/downloads/mysql/ (Windows MSI Installer). During installation, note the **root password** you set.

#### Create database and user
Connect to MySQL (e.g., via MySQL Workbench, HeidiSQL, or command line) and run:

```sql
CREATE DATABASE dofinance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'dofinance'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON dofinance.* TO 'dofinance'@'localhost';
FLUSH PRIVILEGES;
```

#### Load the schema
Run the schema script (creates tables + seeds default categories):

```bash
mysql -u root -p < backend/database/schema.sql
```

Or via MySQL Workbench/HeidiSQL: open `backend/database/schema.sql` and execute it.

#### Configure backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials:
#   DB_USER=dofinance
#   DB_PASSWORD=your-password
#   DB_NAME=dofinance
#   JWT_SECRET=your-random-secret
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials and JWT secret
npm install
npm start          # Production
npm run dev        # Development (nodemon)
```

The API runs on `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev        # Development on http://localhost:5173
npm run build      # Production build
```

The frontend proxies `/api` requests to `http://localhost:5000` (configured in `vite.config.js`).

## Key Features

- **Dashboard:** Balance, income, expense totals; income vs expense charts; recent transactions
- **Transactions:** Add, edit, delete income/expense transactions with categories, dates, descriptions
- **Categories:** Default categories (income & expense) + custom categories with colors and icons
- **Budgets:** Custom date-range budgets per category; utilization tracking; over-budget warnings
- **Reports:** Category breakdown, monthly trends, income vs expense comparison
- **Authentication:** JWT-based registration/login; protected routes; user data isolation

## Localization (Indonesia)

- All currency values formatted as `Rp1.500.000` using `Intl.NumberFormat('id-ID', { currency: 'IDR' })`
- Dates in `dd/MM/yyyy` format
- Timezone: Asia/Jakarta
- Indonesian language throughout the UI

## License

MIT
