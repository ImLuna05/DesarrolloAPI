const pool = require('../config/db');

const PUBLIC_FIELDS = 'id, name, email, phone, role, created_at';

const findAll = async () => {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS} FROM users ORDER BY id ASC`
  );
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
};

const findByEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, phone, role, created_at FROM users WHERE email = ?',
    [email]
  );
  return rows[0] || null;
};

const create = async ({ name, email, password_hash, phone, role }) => {
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password_hash, phone, role)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, password_hash, phone || null, role]
  );
  return findById(result.insertId);
};

const update = async (id, fieldsToUpdate) => {
  const keys = Object.keys(fieldsToUpdate);
  if (keys.length === 0) {
    return findById(id);
  }

  const setClause = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fieldsToUpdate[key]);

  await pool.query(
    `UPDATE users SET ${setClause} WHERE id = ?`,
    [...values, id]
  );
  return findById(id);
};

const removeById = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM users WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = {
  findAll,
  findById,
  findByEmail,
  create,
  update,
  removeById,
};