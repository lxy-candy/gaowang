/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台产品接口路由，挂载在 /api/product 下
 */
const express = require('express');
const liuProductController = require('../controllers/liu_product_controller');

const liuProductRouter = express.Router();

liuProductRouter.get('/list', liuProductController.liuGetProductList);
liuProductRouter.get('/detail', liuProductController.liuGetProductDetail);
liuProductRouter.get('/search', liuProductController.liuSearchProduct);

module.exports = liuProductRouter;
