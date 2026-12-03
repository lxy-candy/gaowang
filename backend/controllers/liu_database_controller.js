/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试接口控制器
 */
const liuDatabaseModel = require('../models/liu_database_model');

/**
 * POST /api/database/test 测试数据库连接
 * 请求体：{ "user": "root", "password": "root" }
 */
async function liuTestConnection(req, res) {
  const liuBody = req.body || {};
  const liuUser = typeof liuBody.user === 'string' ? liuBody.user.trim() : '';
  const liuPassword = typeof liuBody.password === 'string' ? liuBody.password : '';

  if (!liuUser || !liuPassword) {
    res.json({ code: 400, msg: '用户名和密码不能为空', data: null });
    return;
  }

  try {
    const liuData = await liuDatabaseModel.liuCheckConnection(liuUser, liuPassword);
    res.json({ code: 0, msg: '数据库连接成功', data: liuData });
  } catch (liuError) {
    console.error('数据库连接失败：', liuError.message);
    res.json({ code: 1001, msg: '数据库连接失败：' + liuError.message, data: null });
  }
}

module.exports = {
  liuTestConnection
};
