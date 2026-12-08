const pool = require('../config/db');

const BASE_SELECT = `
  SELECT
    a.id,
    a.client_id,
    c.name AS client_name,
    a.barber_id,
    b.name AS barber_name,
    a.service_id,
    s.name AS service_name,
    s.duration_minutes,
    s.price,
    a.start_datetime,
    a.end_datetime,
    a.status,
    a.notes,
    a.created_at
  FROM appointments a
  INNER JOIN users c ON a.client_id = c.id
  INNER JOIN users b ON a.barber_id = b.id
  INNER JOIN services s ON a.service_id = s.id
`;

const findAll = async () => {
  const [rows] = await pool.query(`${BASE_SELECT} ORDER BY a.start_datetime DESC, a.id DESC`);
  return rows;
};

const findById = async (id) => {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE a.id = ?`, [id]);
  return rows[0] || null;
};

const create = async ({
  client_id,
  barber_id,
  service_id,
  start_datetime,
  end_datetime,
  status,
  notes,
}) => {
  const [result] = await pool.query(
    `INSERT INTO appointments
      (client_id, barber_id, service_id, start_datetime, end_datetime, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [client_id, barber_id, service_id, start_datetime, end_datetime, status, notes || null]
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
    `UPDATE appointments SET ${setClause} WHERE id = ?`,
    [...values, id]
  );
  return findById(id);
};

const removeById = async (id) => {
  const [result] = await pool.query(
    'DELETE FROM appointments WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  removeById,
};