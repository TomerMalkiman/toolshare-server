/**
 * models/MaintenanceTip.js
 * שכבת המודל לטבלת maintenance_tips (טבלה עצמאית - טיפים לתחזוקת כלים).
 */
const pool = require('../config/db');

async function create({ toolCategory, title, tipText, difficultyLevel, authorName, estimatedTimeMinutes }) {
  const [result] = await pool.execute(
    `INSERT INTO maintenance_tips (tool_category, title, tip_text, difficulty_level, author_name, estimated_time_minutes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [toolCategory, title, tipText, difficultyLevel, authorName, estimatedTimeMinutes]
  );
  return result.insertId;
}

async function findAll() {
  const [rows] = await pool.execute('SELECT * FROM maintenance_tips ORDER BY created_at DESC');
  return rows;
}

module.exports = { create, findAll };
