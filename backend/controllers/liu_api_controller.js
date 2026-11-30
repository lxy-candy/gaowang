/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统级接口控制器
 */
const liuApiModel = require('../models/liu_api_model');

/**
 * GET /api/health 服务健康检查（含数据库连通状态）
 */
async function liuGetHealth(req, res) {
  let liuDatabaseReady = false;
  try {
    liuDatabaseReady = await liuApiModel.liuCheckDatabase();
  } catch (liuError) {
    console.error('数据库连通检测失败：', liuError.message);
  }

  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      server: 'ok',
      database: liuDatabaseReady,
      timestamp: Date.now()
    }
  });
}

/**
 * GET /api/project-info 项目基本信息
 */
function liuGetProjectInfo(req, res) {
  res.json({
    code: 0,
    msg: '获取项目信息成功',
    data: {
      name: '校园二手交易平台',
      category: '自选',
      owner: '刘馨月',
      studentId: '24001011127',
      techStack: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express', 'MySQL']
    }
  });
}

module.exports = {
  liuGetHealth,
  liuGetProjectInfo
};
