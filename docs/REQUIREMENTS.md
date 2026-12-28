# Personal Finance Management Application — Requirements Summary

## Project Goal
A modern Personal Finance Management Application that helps users manage, track, and understand their personal finances. Built with AI-assisted development, with the developer acting as Senior Full-Stack Developer, Software Architect, and Technical Mentor.

## Target Users
Individuals in Indonesia managing personal income, expenses, categories, and budgets.

## Technology Stack (Approved)
| Layer | Technology |
|-------|------------|
| Frontend | React.js + Vite, JavaScript (no TypeScript for MVP), Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js, REST API |
| Database | MySQL (mysql2 driver) |
| Authentication | JWT + bcrypt |

## Localization (Indonesia)
- Currency: **Indonesian Rupiah (IDR)**, prefix `Rp`
- Internal currency code: `IDR`
- Number formatting: `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`
- Example: `Rp1.500.000`
- Date format: `dd/MM/yyyy`
- Timezone: `Asia/Jakarta`
- No USD or `$` anywhere in the application

## Settled Requirements (Phase 1)

| Decision | Value |
|----------|-------|
| Balance model | Single aggregate balance per user |
| Currency | Single currency (IDR) only |
| Categories | Default categories shipped + user can create custom |
| Starting balance | Rp0 for new users |
| Budget periods | User-defined custom start/end dates (not locked to calendar months) |
| Budgets per category | Multiple budgets per category allowed (overlapping date ranges possible) |
| Overlapping budgets | Limits stack (sum of all active budgets for a category in a given date range) |

## Core Features (MVP)

### A. Dashboard
- Total balance, total income, total expenses (IDR)
- Income vs expense overview
- Charts: income/expense visualization, trends over time
- Recent transactions list
- Date-based filters

### B. Transaction Management
- Add income and expense transactions
- Edit and delete transactions
- View transaction history
- Descriptions/notes
- Categories assigned to each transaction
- Transaction dates

### C. Category Management
- Separate income and expense categories
- Default categories pre-seeded
- Create, edit, delete custom categories
- Icons and colors for categories

### D. Budget Management
- Create budgets with custom date ranges
- Set limits per category
- Monitor budget utilization (percentage)
- Warnings when spending approaches or exceeds limits

### E. Financial Reports
- Income reports, expense reports, category-based reports
- Monthly financial reports
- Income vs expense comparison
- Trend visualization over time

### F. Authentication
- Registration, login, logout
- Protected routes
- Users only access their own data

## Technical Assumptions (Documented)

1. **MySQL server not available locally** — Application code targets MySQL via `mysql2`. A MySQL server must be running (local or remote) for the app to function. Connection configured via environment variables.

2. **Single balance is computed** — No stored `balance` column on users. Balance = SUM(income) - SUM(expense) across all transactions for the user, computed in real time or via aggregation.

3. **Budget overlap = stack** — When multiple budgets for the same category overlap in date, their limits are summed for utilization calculation.

4. **Default categories are deletable** — Users can edit or delete system default categories (no protected "system" flag distinction in MVP).

5. **Transaction date is user-settable** — Users can backdate or future-date transactions.

6. **No recurring transactions** — Deferred to v2.

7. **No account linking / bank import** — All transactions entered manually.

8. **No multi-currency** — IDR only.

9. **Pagination** — Transaction lists paginated (default 20 per page).

## Out of Scope for MVP
- Multiple accounts / wallets
- Multi-currency support
- Bank integration / auto-import
- Recurring transactions
- Investment tracking
- Bill reminders
- Multi-user / family accounts
- Data export (CSV/PDF)

## Next Phase
Proceed to Phase 2 (Documentation Research) → Phase 3 (System Planning) → Phase 5 (Development). Phase 4 specification artifacts (PRD, technical spec, task breakdown) are captured in this document and `docs/DATABASE.md`, `docs/API.md`.