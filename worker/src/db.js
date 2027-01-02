// D1 database helpers.
// Wraps Cloudflare D1's prepared-statement API with a small, consistent
// interface used by the models. This keeps model code readable and makes
// the mysql2 -> D1 migration explicit.

/**
 * Run a SELECT query returning zero or more rows.
 * @param {D1Database} db
 * @param {string} sql
 * @param {Array} params
 * @returns {Promise<Array>}
 */
export async function all(db, sql, params = []) {
  const { results } = await db.prepare(sql).bind(...params).all();
  return results || [];
}

/**
 * Run a query returning a single row (or null).
 * @param {D1Database} db
 * @param {string} sql
 * @param {Array} params
 * @returns {Promise<Object|null>}
 */
export async function get(db, sql, params = []) {
  return await db.prepare(sql).bind(...params).first();
}

/**
 * Run an INSERT/UPDATE/DELETE query.
 * @param {D1Database} db
 * @param {string} sql
 * @param {Array} params
 * @returns {Promise<{ lastInsertId: number|null, changes: number }>}
 */
export async function run(db, sql, params = []) {
  const { meta } = await db.prepare(sql).bind(...params).run();
  return {
    lastInsertId: meta.last_row_id ?? null,
    changes: meta.changes ?? 0,
  };
}
