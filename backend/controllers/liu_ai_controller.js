/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 烘焙配方助手接口控制器
 */
const { liuSuccess, liuFail } = require('../utils/liu_response');
const liuAiModel = require('../models/liu_ai_model');

/**
 * POST /api/ai/bakeassistant
 * 请求体：{ "productName": "牛角可颂", "userQuestion": "没有黄油可以用什么替代？" }
 */
async function liuBakeAssistant(req, res) {
  const liuBody = req.body || {};
  const liuProductName = typeof liuBody.productName === 'string' ? liuBody.productName.trim() : '';
  const liuUserQuestion = typeof liuBody.userQuestion === 'string' ? liuBody.userQuestion.trim() : '';

  if (!liuProductName) {
    return liuFail(res, 400, '产品名称不能为空');
  }

  try {
    const liuAnswer = await liuAiModel.liuRequestBakeAnswer(liuProductName, liuUserQuestion);
    return liuSuccess(res, { aiAnswer: liuAnswer }, '获取烘焙配方成功');
  } catch (liuError) {
    const liuCode = liuError.liuCode || 1003;
    const liuMsg = liuCode === 1002
      ? '后端尚未配置大模型密钥'
      : (liuError.message || 'AI 服务暂时不可用');
    return liuFail(res, liuCode, liuMsg);
  }
}

module.exports = {
  liuBakeAssistant
};
