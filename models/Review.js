/**
 * models/Review.js
 * שכבת המודל לטבלת reviews (טבלה עצמאית - שם הכלי נשמר כטקסט חופשי, לא foreign key ל-tools).
 */
const pool = require('../config/db');

async function create({ toolName, reviewerName, rating, comment, neighborhood, wouldRecommend }) {
  const [result] = await pool.execute(
    `INSERT INTO reviews (tool_name, reviewer_name, rating, comment, neighborhood, would_recommend)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [toolName, reviewerName, rating, comment, neighborhood, wouldRecommend ? 1 : 0]
  );
  return result.insertId;
}

async function findAll() {
  const [rows] = await pool.execute('SELECT * FROM reviews ORDER BY created_at DESC');
  return rows;
}

module.exports = { create, findAll };
