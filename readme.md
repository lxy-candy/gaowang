# 校园二手交易平台

- 学号：24001011127
- 姓名：刘馨月
- 项目类别：自选

## 项目简介

面向校园场景的二手物品交易平台，支持商品发布、分类检索、收藏、下单与评价等业务（功能持续开发中）。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（canvas 动画），无第三方框架 |
| 后端 | Node.js + Express（RESTful + MVC，端口 1127） |
| 数据库 | MySQL 8 |

## 目录结构

```
├── frontend/                 # 前端（由后端 express.static 托管）
│   ├── index.html            # 首页（页面导航入口）
│   ├── css/                  # 样式
│   ├── js/                   # 脚本
│   ├── images/               # 图片资源
│   └── fonts/                # iconfont 图标文件
├── backend/                  # 后端
│   ├── app.js                # 服务入口
│   ├── config/               # 配置（数据库连接池）
│   ├── routes/               # 路由
│   ├── controllers/          # 控制器
│   ├── models/               # 数据访问层
│   ├── .env                  # 数据库凭据（不入库）
│   ├── liu_interface.md      # 接口文档
│   └── liu_database.md       # 数据库脚本记录
├── lxy_prompt.md             # 开发指令记录
└── AGENTS.md                 # 项目开发规则
```

## 运行方式

1. 创建数据库：`liu_campus_market`（字符集 utf8mb4）
2. 在 `backend/` 下安装依赖：`cnpm i`（失败则 `npm i`）
3. 配置 `backend/.env`（`DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`）
4. 启动服务：`node app.js`
5. 访问：<http://localhost:1127>

## 接口约定

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功，所有接口以 `/api` 为前缀。
