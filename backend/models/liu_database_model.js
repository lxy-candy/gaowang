/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试数据访问层，使用页面传入的账号密码直连 MySQL
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/**
 * 使用指定账号密码测试连接项目数据库
 * @param {string} liuUser 数据库用户名
 * @param {string} liuPassword 数据库密码
 * @returns {Promise<object>} 连接成功时返回数据库版本、库名、表数量
 */
async function liuCheckConnection(liuUser, liuPassword) {
  const liuConnection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: liuUser,
    password: liuPassword,
    database: process.env.DB_NAME,
    connectTimeout: 5000
  });

  try {
    const [liuInfoRows] = await liuConnection.query(
      'SELECT VERSION() AS liuVersion, DATABASE() AS liuDatabase'
    );
    const [liuCountRows] = await liuConnection.query(
      'SELECT COUNT(*) AS liuTableCount FROM information_schema.tables WHERE table_schema = ?',
      [process.env.DB_NAME]
    );

    return {
      host: process.env.DB_HOST,
      database: liuInfoRows[0].liuDatabase,
      version: liuInfoRows[0].liuVersion,
      tableCount: liuCountRows[0].liuTableCount
    };
  } finally {
    await liuConnection.end();
  }
}

module.exports = {
  liuCheckConnection
};
