import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';

/**
 * Transaction controllers — Hono versions of the original Express controllers.
 * Preserves all endpoints: create, list, update, delete, summary, byCategory, monthlyTrends.
 * Every operation enforces user ownership (user_id check).
 */
const create = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const { categoryId, type, amount, description, transactionDate } = await c.req.json();

  // Validation (matches express-validator rules in transactionRoutes)
  if (!categoryId || !Number.isInteger(parseInt(categoryId, 10))) {
    return c.json({ success: false, message: 'Valid category is required.' }, 400);
  }
  if (!type || !['income', 'expense'].includes(type)) {
    return c.json({ success: false, message: "Type must be 'income' or 'expense'." }, 400);
  }
  if (amount === undefined || amount === null || isNaN(parseFloat(amount)) || parseFloat(amount) < 0) {
    return c.json({ success: false, message: 'Amount must be a positive number.' }, 400);
  }
  if (!transactionDate) {
    return c.json({ success: false, message: 'Valid transaction date is required.' }, 400);
  }

  try {
    // Verify category belongs to user or is default
    const category = await Category.findById(db, categoryId, userId);
    if (!category) {
      return c.json({ success: false, message: 'Category not found.' }, 404);
    }
    if (category.type !== type) {
      return c.json({ success: false, message: 'Category type does not match transaction type.' }, 400);
    }

    const id = await Transaction.create(db, {
      userId, categoryId, type, amount, description, transactionDate,
    });

    const transaction = await Transaction.findById(db, id, userId);
    return c.json({ success: true, transaction }, 201);
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to create transaction.' }, 500);
  }
};

const list = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const page = parseInt(c.req.query('page') || '1', 10);
  const limit = parseInt(c.req.query('limit') || '20', 10);
  const startDate = c.req.query('startDate');
  const endDate = c.req.query('endDate');
  const type = c.req.query('type');
  const categoryId = c.req.query('categoryId');

  try {
    const transactions = await Transaction.findByUser(db, userId, {
      page, limit, startDate, endDate, type, categoryId,
    });
    const total = await Transaction.countByUser(db, userId, {
      startDate, endDate, type, categoryId,
    });

    return c.json({
      success: true,
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch transactions.' }, 500);
  }
};

const update = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;
  const updates = await c.req.json();

  try {
    const existing = await Transaction.findById(db, id, userId);
    if (!existing) {
      return c.json({ success: false, message: 'Transaction not found.' }, 404);
    }

    // If changing category or type, validate compatibility
    if (updates.categoryId) {
      const category = await Category.findById(db, updates.categoryId, userId);
      if (!category) {
        return c.json({ success: false, message: 'Category not found.' }, 404);
      }
      const targetType = updates.type || existing.type;
      if (category.type !== targetType) {
        return c.json({ success: false, message: 'Category type does not match transaction type.' }, 400);
      }
    }

    const updated = await Transaction.update(db, id, userId, updates);
    if (!updated) {
      return c.json({ success: false, message: 'Transaction not found or no changes made.' }, 404);
    }

    const transaction = await Transaction.findById(db, id, userId);
    return c.json({ success: true, transaction });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to update transaction.' }, 500);
  }
};

const remove = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;

  try {
    const deleted = await Transaction.delete(db, id, userId);
    if (!deleted) {
      return c.json({ success: false, message: 'Transaction not found.' }, 404);
    }
    return c.json({ success: true, message: 'Transaction deleted.' });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to delete transaction.' }, 500);
  }
};

const summary = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const startDate = c.req.query('startDate');
  const endDate = c.req.query('endDate');

  try {
    const rows = await Transaction.getSummary(db, userId, { startDate, endDate });

    let totalIncome = 0;
    let totalExpense = 0;
    rows.forEach((row) => {
      const total = parseFloat(row.total || 0);
      if (row.type === 'income') totalIncome = total;
      if (row.type === 'expense') totalExpense = total;
    });

    return c.json({
      success: true,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch summary.' }, 500);
  }
};

const byCategory = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const startDate = c.req.query('startDate');
  const endDate = c.req.query('endDate');

  try {
    const rows = await Transaction.getByCategory(db, userId, { startDate, endDate });
    return c.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch category breakdown.' }, 500);
  }
};

const monthlyTrends = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const months = parseInt(c.req.query('months') || '6', 10);

  try {
    const rows = await Transaction.getMonthlyTrends(db, userId, months);
    return c.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch trends.' }, 500);
  }
};

export { create, list, update, remove, summary, byCategory, monthlyTrends };
