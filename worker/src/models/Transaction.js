import { all, get, run } from '../db.js';

/**
 * Transaction data layer — D1 (SQLite) backend.
 * Preserves the same method signatures as the original MySQL model.
 *
 * MySQL -> D1 conversions:
 *   DATE_FORMAT(transaction_date, '%Y-%m') -> strftime('%Y-%m', transaction_date)
 *   DATE_SUB(CURDATE(), INTERVAL ? MONTH)  -> computed start date passed as parameter
 *   result.insertId                        -> meta.last_row_id (via run helper)
 *   result.affectedRows                    -> meta.changes (via run helper)
 */
const Transaction = {
  async create(db, { userId, categoryId, type, amount, description, transactionDate }) {
    const { lastInsertId } = await run(
      db,
      `INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, categoryId, type, amount, description || null, transactionDate]
    );
    return lastInsertId;
  },

  async findByUser(db, userId, { page = 1, limit = 20, startDate, endDate, type, categoryId } = {}) {
    const offset = (page - 1) * limit;
    let sql = `
      SELECT t.*, c.name AS category_name, c.type AS category_type, c.color, c.icon
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params = [userId];

    if (startDate) {
      sql += ' AND t.transaction_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND t.transaction_date <= ?';
      params.push(endDate);
    }
    if (type) {
      sql += ' AND t.type = ?';
      params.push(type);
    }
    if (categoryId) {
      sql += ' AND t.category_id = ?';
      params.push(categoryId);
    }

    sql += ' ORDER BY t.transaction_date DESC, t.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return await all(db, sql, params);
  },

  async countByUser(db, userId, { startDate, endDate, type, categoryId } = {}) {
    let sql = 'SELECT COUNT(*) AS total FROM transactions WHERE user_id = ?';
    const params = [userId];

    if (startDate) {
      sql += ' AND transaction_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND transaction_date <= ?';
      params.push(endDate);
    }
    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }
    if (categoryId) {
      sql += ' AND category_id = ?';
      params.push(categoryId);
    }

    const row = await get(db, sql, params);
    return parseInt(row ? row.total : 0, 10);
  },

  async findById(db, id, userId) {
    return await get(
      db,
      `SELECT t.*, c.name AS category_name, c.type AS category_type, c.color, c.icon
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = ? AND t.user_id = ?`,
      [id, userId]
    );
  },

  async update(db, id, userId, updates) {
    const fields = [];
    const params = [];

    if (updates.categoryId !== undefined) {
      fields.push('category_id = ?');
      params.push(updates.categoryId);
    }
    if (updates.type !== undefined) {
      fields.push('type = ?');
      params.push(updates.type);
    }
    if (updates.amount !== undefined) {
      fields.push('amount = ?');
      params.push(updates.amount);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      params.push(updates.description);
    }
    if (updates.transactionDate !== undefined) {
      fields.push('transaction_date = ?');
      params.push(updates.transactionDate);
    }

    if (fields.length === 0) return false;

    params.push(id, userId);
    const { changes } = await run(
      db,
      `UPDATE transactions SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );
    return changes > 0;
  },

  async delete(db, id, userId) {
    const { changes } = await run(
      db,
      'DELETE FROM transactions WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return changes > 0;
  },

  async getSummary(db, userId, { startDate, endDate } = {}) {
    let sql = `
      SELECT
        type,
        COUNT(*) AS count,
        SUM(amount) AS total
      FROM transactions
      WHERE user_id = ?
    `;
    const params = [userId];

    if (startDate) {
      sql += ' AND transaction_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND transaction_date <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY type';

    return await all(db, sql, params);
  },

  async getByCategory(db, userId, { startDate, endDate } = {}) {
    let sql = `
      SELECT c.id, c.name, c.type, c.color, c.icon,
             SUM(t.amount) AS total,
             COUNT(t.id) AS count
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params = [userId];

    if (startDate) {
      sql += ' AND t.transaction_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND t.transaction_date <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY c.id, c.name, c.type, c.color, c.icon ORDER BY total DESC';

    return await all(db, sql, params);
  },

  async getMonthlyTrends(db, userId, months = 6) {
    // MySQL: DATE_SUB(CURDATE(), INTERVAL ? MONTH)
    // D1: compute the start date in JavaScript and bind it as a parameter
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);
    const startDateStr = startDate.toISOString().split('T')[0];

    return await all(
      db,
      `SELECT
         strftime('%Y-%m', transaction_date) AS month,
         type,
         SUM(amount) AS total
       FROM transactions
       WHERE user_id = ?
         AND transaction_date >= ?
       GROUP BY month, type
       ORDER BY month ASC`,
      [userId, startDateStr]
    );
  },
};

export default Transaction;
