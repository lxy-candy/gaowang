/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理接口路由，挂载在 /api/admin 下，全部需要 admin 鉴权
 */
const express = require('express');
const liuAdminController = require('../controllers/liu_admin_controller');
const { liuVerifyToken, liuRequireAdmin } = require('../middleware/liu_auth');

const liuAdminRouter = express.Router();

// 整个后台模块统一校验登录态与管理员角色
liuAdminRouter.use(liuVerifyToken, liuRequireAdmin);

// 产品管理
liuAdminRouter.get('/product/list', liuAdminController.liuAdminProductList);
liuAdminRouter.post('/product/add', liuAdminController.liuAdminProductAdd);
liuAdminRouter.put('/product/:id', liuAdminController.liuAdminProductUpdate);
liuAdminRouter.delete('/product/:id', liuAdminController.liuAdminProductDelete);

// 分类管理
liuAdminRouter.get('/category/list', liuAdminController.liuAdminCategoryList);
liuAdminRouter.post('/category/add', liuAdminController.liuAdminCategoryAdd);
liuAdminRouter.put('/category/:id', liuAdminController.liuAdminCategoryUpdate);
liuAdminRouter.delete('/category/:id', liuAdminController.liuAdminCategoryDelete);

// 用户管理
liuAdminRouter.get('/user/list', liuAdminController.liuAdminUserList);
liuAdminRouter.post('/user/add', liuAdminController.liuAdminUserAdd);
liuAdminRouter.put('/user/:id', liuAdminController.liuAdminUserUpdate);
liuAdminRouter.delete('/user/:id', liuAdminController.liuAdminUserDelete);

// 统计数据
liuAdminRouter.get('/stat/data', liuAdminController.liuAdminStatData);

module.exports = liuAdminRouter;
