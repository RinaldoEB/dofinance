import { all, get, run } from '../db.js';

/**
 * Category data layer — D1 (SQLite) backend.
 * Preserves the same method signatures as the original MySQL model.
 *
 * MySQL -> D1 conversions:
 *   BOOLEAN is_default -> INTEGER (0/1)
 *   result.insertId    -> meta.last_row_id (via run helper)
 *   result.affectedRows -> meta.changes (via run helper)
 */
const Category = {
  async findByUser(db, userId) {
    return await all(
      db,
      'SELECT * FROM categories WHERE user_id = ? OR is_default = 1 ORDER BY type, name',
      [userId]
    );
  },

  async findById(db, id, userId) {
    return await get(
      db,
      'SELECT * FROM categories WHERE id = ? AND (user_id = ? OR is_default = 1)',
      [id, userId]
    );
  },

  async create(db, { userId, name, type, color, icon, isDefault = false }) {
    const { lastInsertId } = await run(
      db,
      `INSERT INTO categories (user_id, name, type, color, icon, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name, type, color, icon, isDefault ? 1 : 0]
    );
    return lastInsertId;
  },

  async update(db, id, userId, updates) {
    const fields = [];
    const params = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      params.push(updates.name);
    }
    if (updates.color !== undefined) {
      fields.push('color = ?');
      params.push(updates.color);
    }
    if (updates.icon !== undefined) {
      fields.push('icon = ?');
      params.push(updates.icon);
    }
    if (updates.type !== undefined) {
      fields.push('type = ?');
      params.push(updates.type);
    }

    if (fields.length === 0) return false;

    params.push(id, userId);
    const { changes } = await run(
      db,
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );
    return changes > 0;
  },

  async delete(db, id, userId) {
    const { changes } = await run(
      db,
      'DELETE FROM categories WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return changes > 0;
  },

  async seedDefaultCategories(db) {
    const defaultCategories = [
      // Income
      { name: 'Gaji', type: 'income', color: '#10B981', icon: 'arrow-up', is_default: true },
      { name: 'Freelance', type: 'income', color: '#10B981', icon: 'briefcase', is_default: true },
      { name: 'Bonus', type: 'income', color: '#10B981', icon: 'gift', is_default: true },
      { name: 'Investasi', type: 'income', color: '#10B981', icon: 'trending-up', is_default: true },
      { name: 'Lainnya (Pemasukan)', type: 'income', color: '#10B981', icon: 'plus', is_default: true },
      // Expense
      { name: 'Makanan & Minuman', type: 'expense', color: '#EF4444', icon: 'shopping-bag', is_default: true },
      { name: 'Transportasi', type: 'expense', color: '#EF4444', icon: 'car', is_default: true },
      { name: 'Perumahan', type: 'expense', color: '#EF4444', icon: 'home', is_default: true },
      { name: 'Listrik, Air & Internet', type: 'expense', color: '#EF4444', icon: 'plug', is_default: true },
      { name: 'Belanja', type: 'expense', color: '#EF4444', icon: 'tag', is_default: true },
      { name: 'Kesehatan', type: 'expense', color: '#EF4444', icon: 'heart', is_default: true },
      { name: 'Hiburan', type: 'expense', color: '#EF4444', icon: 'film', is_default: true },
      { name: 'Pendidikan', type: 'expense', color: '#EF4444', icon: 'book', is_default: true },
      { name: 'Lainnya (Pengeluaran)', type: 'expense', color: '#EF4444', icon: 'plus', is_default: true },
    ];

    for (const cat of defaultCategories) {
      await run(
        db,
        `INSERT INTO categories (user_id, name, type, color, icon, is_default)
         VALUES (NULL, ?, ?, ?, ?, ?)`,
        [cat.name, cat.type, cat.color, cat.icon, cat.is_default ? 1 : 0]
      );
    }
  },
};

export default Category;
