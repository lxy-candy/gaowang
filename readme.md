# 麦香面包房 · 面包烘焙网站（PC 端）

- 学号：24001011127
- 姓名：刘馨月
- 项目类别：模仿 + 自制
- 端：PC 端

## 项目简介

以线下手作面包店为原型的 PC 端烘焙电商网站，前台包含首页、产品列表、产品详情、登录、注册、个人中心、搜索、烘焙课堂共 8 个页面，并配套独立后台管理系统（产品、分类、用户三大实体管理 + 数据仪表盘）。项目内置 AI 烘焙配方智能助手与个性化加权推荐算法。

## 技术架构

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 / CSS3 / ES6 JavaScript，Flex + Grid 布局，canvas 动画 |
| 后端 | Node.js + Express（RESTful + MVC，端口 1127），express.static 托管前端 |
| 数据库 | MySQL 8（utf8mb4） |
| 鉴权 | JWT（jsonwebtoken）+ bcryptjs 密码加密 |
| 图表 | ECharts（本地文件，非 CDN） |
| 大模型 | OpenAI 兼容接口，后端代理调用（密钥存 `.env`） |

## 页面清单

| 前台页面 | 说明 |
| --- | --- |
| `index.html` | 首页：轮播、新品与产品推荐、品牌故事 |
| `list.html` | 产品列表：分类筛选、分页、搜索 |
| `detail.html` | 产品详情：URL 传参、收藏、AI 配方助手、相关推荐 |
| `login.html` / `register.html` | 登录 / 注册（表单校验、token 登录态） |
| `profile.html` | 个人中心：信息、收藏、浏览历史、管理后台入口 |
| `search.html` | 搜索结果：关键词过滤、搜索历史 |
| `about.html` | 烘焙课堂：品牌故事与配方知识 Tab |

| 后台页面 | 说明 |
| --- | --- |
| `admin/login.html` | 管理员登录 |
| `admin/index.html` | 仪表盘（ECharts 图表） |
| `admin/product.html` | 产品管理（增删改查、搜索、分页） |
| `admin/category.html` | 分类管理 |
| `admin/user.html` | 用户管理 |

## 目录结构

```
├── frontend/                 # 前端（由后端 express.static 托管）
│   ├── index.html            # 首页
│   ├── list.html / detail.html
│   ├── login.html / register.html
│   ├── profile.html / search.html / about.html
│   ├── database.html         # 数据库连接自检工具
│   ├── admin/                # 后台管理页面
│   ├── css/                  # 样式
│   ├── js/                   # 脚本（含本地 echarts.min.js）
│   ├── images/               # 本地图片素材
│   └── fonts/                # 本地图标
├── backend/                  # 后端
│   ├── app.js                # 服务入口
│   ├── config/ routes/ controllers/ models/ middleware/ utils/
│   ├── .env                  # 数据库与大模型密钥（不入库）
│   ├── liu_interface.md      # 接口文档
│   └── liu_database.md       # 数据库脚本记录
├── lxy_prompt.md             # 开发指令记录
├── AGENTS.md                 # 项目开发规则
└── start_backend.bat         # 一键启动后端
```

## 本地运行

1. 创建数据库：`liu_campus_market`（utf8mb4），按 `backend/liu_database.md` 执行建表与测试数据 SQL
2. 进入 `backend/` 安装依赖：`cnpm i`（失败则 `npm i`）
3. 配置 `backend/.env`：
   - `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`
   - `JWT_SECRET`、`AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`（AI 助手需要）
4. 启动服务：双击根目录 `start_backend.bat`，或执行 `node app.js`
5. 访问 <http://localhost:1127>，后台地址 <http://localhost:1127/admin/login.html>

## 测试账号

- 管理员：`admin` / `admin123`
- 普通用户：`xiaoming` / `123456`

## 接口约定

统一响应：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功，所有接口以 `/api` 为前缀，详细清单见 `backend/liu_interface.md`。
