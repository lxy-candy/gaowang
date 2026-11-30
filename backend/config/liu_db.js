/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池，凭据全部来自 backend/.env
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const liuDbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

module.exports = liuDbPool;
