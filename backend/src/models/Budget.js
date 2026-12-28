const pool = require('../config/db');

const Budget = {
  async create({ userId, categoryId, amount, startDate, endDate }) {
    const [result] = await pool.query(
      `INSERT INTO budgets (user_id, category_id, amount, start_date, end_date)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, categoryId, amount, startDate, endDate]
    );
    return result.insertId;
  },

  async findByUser(userId) {
    const [rows] = await pool.query(
      `SELECT b.*, c.name AS category_name, c.type AS category_type, c.color, c.icon
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = ?
       ORDER BY b.start_date DESC, c.name ASC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const [rows] = await pool.query(
      'SELECT * FROM budgets WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0];
  },

  async update(id, userId, updates) {
    const fields = [];
    const params = [];

    if (updates.amount !== undefined) {
      fields.push('amount = ?');
      params.push(updates.amount);
    }
    if (updates.startDate !== undefined) {
      fields.push('start_date = ?');
      params.push(updates.startDate);
    }
    if (updates.endDate !== undefined) {
      fields.push('end_date = ?');
      params.push(updates.endDate);
    }
    if (updates.categoryId !== undefined) {
      fields.push('category_id = ?');
      params.push(updates.categoryId);
    }

    if (fields.length === 0) return false;

    params.push(id, userId);
    const sql = `UPDATE budgets SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    const [result] = await pool.query(sql, params);
    return result.affectedRows > 0;
  },

  async delete(id, userId) {
    const [result] = await pool.query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  },

  /**
   * Get budget utilization for all categories of a user.
   * Overlapping budget limits stack (summed).
   */
  async getUtilization(userId, { startDate, endDate } = {}) {
    // Get all categories the user can see (own + defaults)
    const [categories] = await pool.query(
      'SELECT id, name, type, color, icon FROM categories WHERE user_id = ? OR is_default = TRUE ORDER BY type, name',
      [userId]
    );

    // Get all budgets for the user that overlap the query window
    let budgetSql = `
      SELECT b.category_id, SUM(b.amount) AS total_limit
      FROM budgets b
      WHERE b.user_id = ?
    `;
    const budgetParams = [userId];

    if (startDate && endDate) {
      budgetSql += ' AND b.start_date <= ? AND b.end_date >= ?';
      budgetParams.push(endDate, startDate);
    } else if (startDate) {
      budgetSql += ' AND b.end_date >= ?';
      budgetParams.push(startDate);
    } else if (endDate) {
      budgetSql += ' AND b.start_date <= ?';
      budgetParams.push(endDate);
    }

    budgetSql += ' GROUP BY b.category_id';
    const [budgets] = await pool.query(budgetSql, budgetParams);

    const budgetMap = {};
    budgets.forEach((b) => {
      budgetMap[b.category_id] = parseFloat(b.total_limit || 0);
    });

    // Get actual spending per category in the same window
    let spendSql = `
      SELECT t.category_id, t.type, SUM(t.amount) AS total_spent
      FROM transactions t
      WHERE t.user_id = ?
    `;
    const spendParams = [userId];

    if (startDate) {
      spendSql += ' AND t.transaction_date >= ?';
      spendParams.push(startDate);
    }
    if (endDate) {
      spendSql += ' AND t.transaction_date <= ?';
      spendParams.push(endDate);
    }

    spendSql += ' GROUP BY t.category_id, t.type';
    const [spending] = await pool.query(spendSql, spendParams);

    const spendMap = {};
    spending.forEach((s) => {
      const key = `${s.category_id}:${s.type}`;
      spendMap[key] = parseFloat(s.total_spent || 0);
    });

    return categories.map((cat) => {
      const totalLimit = budgetMap[cat.id] || 0;
      const totalSpent = spendMap[`${cat.id}:${cat.type}`] || 0;
      const utilization = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
      const remaining = totalLimit - totalSpent;

      return {
        category: cat,
        totalLimit,
        totalSpent,
        remaining,
        utilization: Math.round(utilization * 100) / 100,
        exceeded: totalSpent > totalLimit,
        warning: utilization >= 80 && utilization < 100,
      };
    });
  },
};

module.exports = Budget;
