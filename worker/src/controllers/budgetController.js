import Budget from '../models/Budget.js';
import Category from '../models/Category.js';

/**
 * Budget controllers — Hono versions of the original Express controllers.
 * Preserves all endpoints: list, create, update, delete, utilization.
 * Every operation enforces user ownership (user_id check).
 */
const list = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  try {
    const budgets = await Budget.findByUser(db, userId);
    return c.json({ success: true, budgets });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch budgets.' }, 500);
  }
};

const create = async (c) => {
  const db = c.get('db');
  const { categoryId, amount, startDate, endDate } = await c.req.json();
  const userId = c.get('user').id;

  // Validation (matches express-validator rules in budgetRoutes)
  if (!categoryId || !Number.isInteger(parseInt(categoryId, 10))) {
    return c.json({ success: false, message: 'Valid category is required.' }, 400);
  }
  if (amount === undefined || amount === null || isNaN(parseFloat(amount)) || parseFloat(amount) < 0) {
    return c.json({ success: false, message: 'Amount must be a positive number.' }, 400);
  }
  if (!startDate) {
    return c.json({ success: false, message: 'Valid start date is required.' }, 400);
  }
  if (!endDate) {
    return c.json({ success: false, message: 'Valid end date is required.' }, 400);
  }

  try {
    const category = await Category.findById(db, categoryId, userId);
    if (!category) {
      return c.json({ success: false, message: 'Category not found.' }, 404);
    }

    const id = await Budget.create(db, { userId, categoryId, amount, startDate, endDate });
    const budget = await Budget.findById(db, id, userId);
    return c.json({ success: true, budget }, 201);
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to create budget.' }, 500);
  }
};

const update = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;
  const updates = await c.req.json();

  try {
    const budget = await Budget.findById(db, id, userId);
    if (!budget) {
      return c.json({ success: false, message: 'Budget not found.' }, 404);
    }

    const updated = await Budget.update(db, id, userId, updates);
    if (!updated) {
      return c.json({ success: false, message: 'Budget not found or no changes made.' }, 404);
    }

    const updatedBudget = await Budget.findById(db, id, userId);
    return c.json({ success: true, budget: updatedBudget });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to update budget.' }, 500);
  }
};

const remove = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;

  try {
    const deleted = await Budget.delete(db, id, userId);
    if (!deleted) {
      return c.json({ success: false, message: 'Budget not found.' }, 404);
    }
    return c.json({ success: true, message: 'Budget deleted.' });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to delete budget.' }, 500);
  }
};

const utilization = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  const startDate = c.req.query('startDate');
  const endDate = c.req.query('endDate');

  try {
    const result = await Budget.getUtilization(db, userId, { startDate, endDate });
    return c.json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch budget utilization.' }, 500);
  }
};

export { list, create, update, remove, utilization };
