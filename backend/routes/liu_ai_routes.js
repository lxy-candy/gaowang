/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 烘焙配方助手接口路由，挂载在 /api/ai 下
 */
const express = require('express');
const liuAiController = require('../controllers/liu_ai_controller');

const liuAiRouter = express.Router();

liuAiRouter.post('/bakeassistant', liuAiController.liuBakeAssistant);

module.exports = liuAiRouter;
