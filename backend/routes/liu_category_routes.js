/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台分类接口路由，挂载在 /api/category 下
 */
const express = require('express');
const liuCategoryController = require('../controllers/liu_category_controller');

const liuCategoryRouter = express.Router();

liuCategoryRouter.get('/list', liuCategoryController.liuGetCategoryList);

module.exports = liuCategoryRouter;
