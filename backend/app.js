/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后端服务入口，Express + MVC，端口固定 1127，托管 frontend 目录
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const liuApiRouter = require('./routes/liu_api_routes');
const liuDatabaseRouter = require('./routes/liu_database_routes');
const liuProductRouter = require('./routes/liu_product_routes');
const liuCategoryRouter = require('./routes/liu_category_routes');
const liuUserRouter = require('./routes/liu_user_routes');
const liuAdminRouter = require('./routes/liu_admin_routes');
const liuAiRouter = require('./routes/liu_ai_routes');

const liuApp = express();
const liuPort = 1127;
const liuFrontendDir = path.join(__dirname, '..', 'frontend');

// 支持所有跨域访问
liuApp.use(cors());
liuApp.use(express.json());
liuApp.use(express.urlencoded({ extended: true }));

// 托管前端静态页面
liuApp.use(express.static(liuFrontendDir));

// 所有接口统一以 /api 为前缀
liuApp.use('/api', liuApiRouter);
liuApp.use('/api/database', liuDatabaseRouter);
liuApp.use('/api/product', liuProductRouter);
liuApp.use('/api/category', liuCategoryRouter);
liuApp.use('/api/user', liuUserRouter);
liuApp.use('/api/admin', liuAdminRouter);
liuApp.use('/api/ai', liuAiRouter);

// 未匹配到的接口统一返回 404
liuApp.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 全局异常处理
liuApp.use((err, req, res, next) => {
  console.error('服务器异常：', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

liuApp.listen(liuPort, () => {
  console.log('后端服务已启动：http://localhost:' + liuPort);
  console.log('前端静态目录：' + liuFrontendDir);
});
