/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：系统级接口路由，统一挂载在 /api 下
 */
const express = require('express');
const liuApiController = require('../controllers/liu_api_controller');

const liuApiRouter = express.Router();

liuApiRouter.get('/health', liuApiController.liuGetHealth);
liuApiRouter.get('/project-info', liuApiController.liuGetProjectInfo);

module.exports = liuApiRouter;
