import { run, get } from '../db.js';

/**
 * User data layer — D1 (SQLite) backend.
 * Preserves the same method signatures as the original MySQL model.
 */
const User = {
  async create(db, { name, email, hashedPassword }) {
    const { lastInsertId } = await run(
      db,
      'INSERT INTO users (name, email, password, currency) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'IDR']
    );
    return { id: lastInsertId, name, email };
  },

  async findByEmail(db, email) {
    return await get(
      db,
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
  },

  async findById(db, id) {
    return await get(
      db,
      'SELECT id, name, email, currency, created_at FROM users WHERE id = ?',
      [id]
    );
  },
};

export default User;
