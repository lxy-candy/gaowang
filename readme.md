# 麦香面包房 · 面包烘焙网站（PC 端）

- 学号：24001011127
- 姓名：刘馨月
- 项目类别：模仿 + 自制
- 端：PC 端
- 更新时间：2026-12-07

## 项目简介

以线下手作面包店为原型的 PC 端烘焙电商网站，前台包含首页、产品列表、产品详情、登录、注册、个人中心、搜索、烘焙课堂共 8 个页面，并配套独立后台管理系统（产品、分类、用户三大实体管理 + 数据仪表盘）。项目内置 AI 烘焙配方智能助手与个性化加权推荐算法。

## 功能亮点

- **前台 8 页**：首页轮播、分类选购、产品列表分页筛选、详情页 URL 传参、搜索历史、烘焙课堂 Tab
- **后台 5 页**：管理员登录 + JWT 鉴权，产品 / 分类 / 用户三实体列表、搜索、分页、新增、编辑、删除
- **数据仪表盘**：本地 ECharts 两张图表（各分类产品数量柱状图、近 7 天注册用户折线图），数据来自统计接口
- **AI 烘焙配方助手**：详情页弹窗提问，后端代理调用大模型，按「食材配料 / 烘烤参数 / 避坑贴士」三段输出，按钮防抖 + loading + 友好错误提示
- **个性化推荐算法**：原生 ES6 实现，同分类浏览 +5、同分类收藏 +8、7 天内浏览 +3、7~14 天 +1，详情页排除当前产品，取前 4 条
- **6 个 JavaScript 效果**：轮播、Tab 选项卡、搜索过滤与分页、滚动监听吸顶与返回顶部、localStorage 本地存储、表单正则校验
- **3 类动画**：卡片 hover `transition`、新品标签 `@keyframes` 呼吸动画、首页 canvas 面粉颗粒粒子背景
- **本地化资源**：图片、iconfont、SVG 图标、ECharts 全部本地引用，无任何 CDN 外链；类名 / 变量 / 函数 / 数据表统一 `liu_` 前缀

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
│   ├── database.html         # 数据库连接自检工具（不在前台导航）
│   ├── admin/                # 后台管理页面
│   ├── css/                  # 样式
│   ├── js/                   # 脚本（含本地 echarts.min.js）
│   ├── images/               # 本地图片素材
│   └── fonts/                # 本地图标（iconfont / SVG）
├── backend/                  # 后端
│   ├── app.js                # 服务入口
│   ├── config/ routes/ controllers/ models/ middleware/ utils/
│   ├── .env                  # 数据库与大模型密钥（不入库）
│   ├── liu_interface.md      # 接口文档
│   └── liu_database.md       # 数据库脚本记录
├── 24001011127-刘馨月.sql     # 数据库完整导出（可直接导入重建）
├── lxy_prompt.md             # 开发指令记录
├── AGENTS.md                 # 项目开发规则
├── 项目说明.txt               # 项目需求说明
└── start_backend.bat         # 一键启动后端
```

## 本地运行

1. 创建数据库并导入数据（二选一）：
   - 直接导入根目录 `24001011127-刘馨月.sql`；
   - 或按 `backend/liu_database.md` 依次执行建表与测试数据 SQL（库名 `liu_campus_market`，utf8mb4）
2. 进入 `backend/` 安装依赖：`cnpm i`（失败则 `npm i`）
3. 配置 `backend/.env`：
   - `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`（本机 root 密码为 `root`）
   - `JWT_SECRET`、`AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`（AI 助手需要；未填写时接口返回非 0 code，前端显示友好提示）
4. 启动服务：双击根目录 `start_backend.bat`，或执行 `node app.js`
5. 访问前台 <http://localhost:1127>，后台登录 <http://localhost:1127/admin/login.html>（个人中心页也提供后台入口）
6. 数据库自检：访问 <http://localhost:1127/database.html>

## 测试账号

- 管理员：`lxy24001011127` / `123456`
- 普通用户：`24001011127` / `123456`

## 接口约定

统一响应：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功，未登录 / 无权限分别返回 `code: 401` / `403`；所有接口以 `/api` 为前缀，详细清单见 `backend/liu_interface.md`。
