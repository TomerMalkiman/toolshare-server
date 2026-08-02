/**
 * models/Tool.js
 * שכבת המודל לטבלת tools (טבלה עצמאית - ללא foreign keys).
 */
const pool = require('../config/db');

async function create({ toolName, category, description, conditionStatus, depositAmount, ownerName, phone, neighborhood, notes }) {
  const [result] = await pool.execute(
    `INSERT INTO tools (tool_name, category, description, condition_status, deposit_amount, owner_name, phone, neighborhood, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [toolName, category, description, conditionStatus, depositAmount, ownerName, phone, neighborhood, notes || null]
  );
  return result.insertId;
}

async function findAll() {
  const [rows] = await pool.execute('SELECT * FROM tools ORDER BY created_at DESC');
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM tools WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

module.exports = { create, findAll, findById };
