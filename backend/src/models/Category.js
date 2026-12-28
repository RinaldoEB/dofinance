const pool = require('../config/db');

const Category = {
  async findByUser(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE user_id = ? OR is_default = TRUE ORDER BY type, name',
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE id = ? AND (user_id = ? OR is_default = TRUE)',
      [id, userId]
    );
    return rows[0];
  },

  async create({ userId, name, type, color, icon, isDefault = false }) {
    const [result] = await pool.query(
      `INSERT INTO categories (user_id, name, type, color, icon, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name, type, color, icon, isDefault]
    );
    return result.insertId;
  },

  async update(id, userId, updates) {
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

    // Only the owner can update; system defaults (user_id IS NULL) are read-only
    params.push(id, userId);
    const sql = `UPDATE categories SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    const [result] = await pool.query(sql, params);
    return result.affectedRows > 0;
  },

  async delete(id, userId) {
    // Users can delete their own categories. System defaults (user_id IS NULL) cannot be deleted by users.
    const [result] = await pool.query(
      'DELETE FROM categories WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  },

  async seedDefaultCategories() {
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
      await pool.query(
        `INSERT INTO categories (user_id, name, type, color, icon, is_default)
         VALUES (NULL, ?, ?, ?, ?, ?)`,
        [cat.name, cat.type, cat.color, cat.icon, cat.is_default]
      );
    }
  },
};

module.exports = Category;
