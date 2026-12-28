const pool = require('../config/db');

const User = {
  async create({ name, email, hashedPassword }) {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, currency) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'IDR']
    );
    return { id: result.insertId, name, email };
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT id, name, email, currency, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  },
};

module.exports = User;
