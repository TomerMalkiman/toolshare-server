/**
 * models/User.js
 * שכבת המודל (Model) לטבלת users - הרשמה/התחברות.
 * המודל אחראי אך ורק על תקשורת עם בסיס הנתונים (שאילתות SQL); לוגיקת האימות עצמה נמצאת ב-controller.
 */
const pool = require('../config/db');

async function create({ username, passwordHash, city, neighborhood, birthYear, occupation }) {
  const [result] = await pool.execute(
    `INSERT INTO users (username, password_hash, city, neighborhood, birth_year, occupation)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [username, passwordHash, city, neighborhood, birthYear, occupation]
  );
  return result.insertId;
}

async function findByUsername(username) {
  const [rows] = await pool.execute(
    'SELECT * FROM users WHERE username = ? LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, username, city, neighborhood, birth_year, occupation, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

module.exports = { create, findByUsername, findById };
