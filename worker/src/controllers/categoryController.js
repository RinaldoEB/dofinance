import Category from '../models/Category.js';

/**
 * Category controllers — Hono versions of the original Express controllers.
 * Preserves all endpoints: list, create, update, delete.
 * System default categories (user_id IS NULL) are read-only for users.
 */
const list = async (c) => {
  const db = c.get('db');
  const userId = c.get('user').id;
  try {
    const categories = await Category.findByUser(db, userId);
    return c.json({ success: true, categories });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to fetch categories.' }, 500);
  }
};

const create = async (c) => {
  const db = c.get('db');
  const { name, type, color, icon } = await c.req.json();
  const userId = c.get('user').id;

  // Validation (matches express-validator rules in categoryRoutes)
  if (!name || !name.trim()) {
    return c.json({ success: false, message: 'Category name is required.' }, 400);
  }
  if (!type || !['income', 'expense'].includes(type)) {
    return c.json({ success: false, message: "Type must be 'income' or 'expense'." }, 400);
  }

  try {
    const id = await Category.create(db, { userId, name, type, color, icon, isDefault: false });
    const category = await Category.findById(db, id, userId);
    return c.json({ success: true, category }, 201);
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to create category.' }, 500);
  }
};

const update = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;
  const updates = await c.req.json();

  try {
    const category = await Category.findById(db, id, userId);
    if (!category) {
      return c.json({ success: false, message: 'Category not found.' }, 404);
    }

    // System default categories (user_id = null) are read-only for users
    if (category.user_id === null) {
      return c.json({ success: false, message: 'Default categories cannot be edited.' }, 403);
    }

    const updated = await Category.update(db, id, userId, updates);
    if (!updated) {
      return c.json({ success: false, message: 'Category not found or no changes made.' }, 404);
    }

    const updatedCategory = await Category.findById(db, id, userId);
    return c.json({ success: true, category: updatedCategory });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to update category.' }, 500);
  }
};

const remove = async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const userId = c.get('user').id;

  try {
    const category = await Category.findById(db, id, userId);
    if (!category) {
      return c.json({ success: false, message: 'Category not found.' }, 404);
    }

    // Prevent deleting system default categories
    if (category.user_id === null) {
      return c.json({ success: false, message: 'Default categories cannot be deleted.' }, 403);
    }

    const deleted = await Category.delete(db, id, userId);
    if (!deleted) {
      return c.json({ success: false, message: 'Category not found.' }, 404);
    }

    return c.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Failed to delete category.' }, 500);
  }
};

export { list, create, update, remove };
