import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';

import authRoutes from './routes/authRoutes';
import transactionRoutes from './routes/transactionRoutes';
import categoryRoutes from './routes/categoryRoutes';
import budgetRoutes from './routes/budgetRoutes';

// Cloudflare Worker entry point for DoFinance API.
// The D1 database is available via c.env.DB (bound in wrangler.toml).
// JWT secret is available via c.env.JWT_SECRET (set via wrangler secret).

const app = new Hono();

// Security headers (replaces helmet)
app.use('*', secureHeaders());

// CORS — configured for local dev and production frontend domain
// FRONTEND_URL is set via wrangler.toml [vars] (production) or .dev.vars (local dev)
app.use('*', cors({
  origin: (origin, c) => {
    const frontendUrl = c.env.FRONTEND_URL;

    // Always allow localhost origins for local development
    if (origin === 'http://localhost:5173' || origin === 'http://127.0.0.1:5173') {
      return origin;
    }

    // Allow the production frontend URL from environment variable
    if (frontendUrl && origin === frontendUrl) {
      return origin;
    }

    // Origin not explicitly allowed — return undefined so no
    // Access-Control-Allow-Origin header is set (browser blocks the request)
    return undefined;
  },
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
}));

// Inject D1 binding into context for all routes
app.use('*', async (c, next) => {
  c.set('db', c.env.DB);
  await next();
});

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', service: 'dofinance-backend', timestamp: new Date().toISOString() });
});

// Mount API routes (matching original Express mount paths)
app.route('/api/auth', authRoutes);
app.route('/api/transactions', transactionRoutes);
app.route('/api/categories', categoryRoutes);
app.route('/api/budgets', budgetRoutes);

// 404 handler
app.notFound((c) => {
  return c.json({ success: false, message: 'Route not found' }, 404);
});

// Global error handler
app.onError((err, c) => {
  console.error(err);
  return c.json(
    { success: false, message: 'Internal server error' },
    500
  );
});

export default app;
