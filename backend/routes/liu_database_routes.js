/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库相关接口路由，统一挂载在 /api/database 下
 */
const express = require('express');
const liuDatabaseController = require('../controllers/liu_database_controller');

const liuDatabaseRouter = express.Router();

liuDatabaseRouter.post('/test', liuDatabaseController.liuTestConnection);

module.exports = liuDatabaseRouter;
