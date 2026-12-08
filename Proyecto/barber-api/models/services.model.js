const pool = require('../config/db');

const findAllActive = async () => {
  const [rows] = await pool.query(
    'SELECT id, name, description, duration_minutes, price, is_active FROM services WHERE is_active = TRUE ORDER BY id ASC'
  );
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, name, description, duration_minutes, price, is_active FROM services WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const create = async ({ name, description, duration_minutes, price }) => {
  const [result] = await pool.query(
    'INSERT INTO services (name, description, duration_minutes, price) VALUES (?, ?, ?, ?)',
    [name, description || null, duration_minutes, price]
  );
  return findById(result.insertId);
};

const update = async (id, { name, description, duration_minutes, price, is_active }) => {
  await pool.query(
    `UPDATE services
     SET name = ?, description = ?, duration_minutes = ?, price = ?, is_active = ?
     WHERE id = ?`,
    [name, description || null, duration_minutes, price, is_active, id]
  );
  return findById(id);
};

const softDelete = async (id) => {
  const [result] = await pool.query(
    'UPDATE services SET is_active = FALSE WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = { findAllActive, findById, create, update, softDelete };