/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户接口路由，挂载在 /api/user 下
 */
const express = require('express');
const liuUserController = require('../controllers/liu_user_controller');
const { liuVerifyToken } = require('../middleware/liu_auth');

const liuUserRouter = express.Router();

liuUserRouter.post('/login', liuUserController.liuLogin);
liuUserRouter.post('/register', liuUserController.liuRegister);
liuUserRouter.get('/info', liuVerifyToken, liuUserController.liuGetUserInfo);

module.exports = liuUserRouter;
