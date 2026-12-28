const pool = require('../config/db');

const Transaction = {
  async create({ userId, categoryId, type, amount, description, transactionDate }) {
    const [result] = await pool.query(
      `INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, categoryId, type, amount, description || null, transactionDate]
    );
    return result.insertId;
  },

  async findByUser(userId, { page = 1, limit = 20, startDate, endDate, type, categoryId } = {}) {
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

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async countByUser(userId, { startDate, endDate, type, categoryId } = {}) {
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

    const [rows] = await pool.query(sql, params);
    return parseInt(rows[0].total, 10);
  },

  async findById(id, userId) {
    const [rows] = await pool.query(
      `SELECT t.*, c.name AS category_name, c.type AS category_type, c.color, c.icon
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.id = ? AND t.user_id = ?`,
      [id, userId]
    );
    return rows[0];
  },

  async update(id, userId, updates) {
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
    const sql = `UPDATE transactions SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    const [result] = await pool.query(sql, params);
    return result.affectedRows > 0;
  },

  async delete(id, userId) {
    const [result] = await pool.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  },

  async getSummary(userId, { startDate, endDate } = {}) {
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

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async getByCategory(userId, { startDate, endDate } = {}) {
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

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async getMonthlyTrends(userId, months = 6) {
    const [rows] = await pool.query(
      `SELECT
         DATE_FORMAT(transaction_date, '%Y-%m') AS month,
         type,
         SUM(amount) AS total
       FROM transactions
       WHERE user_id = ?
         AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL ? MONTH)
       GROUP BY month, type
       ORDER BY month ASC`,
      [userId, months]
    );
    return rows;
  },
};

module.exports = Transaction;
