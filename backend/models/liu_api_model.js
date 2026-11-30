/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统级数据访问层
 */
const liuDbPool = require('../config/liu_db');

/**
 * 检测数据库是否连通
 * @returns {Promise<boolean>} 连通返回 true，否则抛出异常
 */
async function liuCheckDatabase() {
  const liuConnection = await liuDbPool.getConnection();
  try {
    await liuConnection.ping();
    return true;
  } finally {
    liuConnection.release();
  }
}

module.exports = {
  liuCheckDatabase
};
