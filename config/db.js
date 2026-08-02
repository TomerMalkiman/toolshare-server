/**
 * config/db.js
 * בריכת חיבורים (connection pool) לבסיס הנתונים MySQL.
 * כל המודלים (models/*.js) משתמשים באובייקט הזה כדי להריץ שאילתות.
 * הפרטים מגיעים ממשתני סביבה (.env) - ראו .env.example.
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_general_ci'
});

module.exports = pool;
