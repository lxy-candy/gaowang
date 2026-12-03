# Tasks

- [x] Task 1: 项目规则与骨架调整
  - [x] SubTask 1.1: 更新 `AGENTS.md`：主题改为面包烘焙网站、保留 `liu_` 前缀与 1127 端口规则、`.env` 增加 `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL`
  - [x] SubTask 1.2: 重写 `README.md`（项目概况、技术架构、目录结构、本地运行步骤、页面清单）
  - [x] SubTask 1.3: 删除旧「校园二手交易平台」页面与旧导航内容，保留 `database.html`（移出导航）

- [x] Task 2: 数据库设计与初始化
  - [x] SubTask 2.1: 创建 `liu_category`（id、cat_name、sort）并插入 ≥8 条真实烘焙分类数据
  - [x] SubTask 2.2: 创建 `liu_product`（id、name、cover_img、price、category_id、material、bake_temp、description、is_new、create_time）并插入 ≥8 条真实产品数据
  - [x] SubTask 2.3: 创建 `liu_user`（id、username、password、email、role、create_time）并插入 ≥8 条测试用户（密码 bcrypt 加密，含 1 个 admin）
  - [x] SubTask 2.4: 将建表与 INSERT 语句按顺序追加到 `backend/liu_database.md`

- [x] Task 3: 后端基础能力
  - [x] SubTask 3.1: 安装 `jsonwebtoken`、`bcryptjs`（cnpm 优先）
  - [x] SubTask 3.2: 补充 `.env` 中 AI 配置项（占位值，密钥由用户填入）
  - [x] SubTask 3.3: 实现统一响应工具与 token 鉴权中间件（未登录返回 401）

- [x] Task 4: 前台业务接口
  - [x] SubTask 4.1: 产品列表 `GET /api/product/list`（分页 + 分类筛选，返回 total/list）
  - [x] SubTask 4.2: 产品详情 `GET /api/product/detail?id=`、分类列表 `GET /api/category/list`
  - [x] SubTask 4.3: 产品搜索 `GET /api/product/search?kw=&page=&size=`
  - [x] SubTask 4.4: 登录 `POST /api/user/login`、注册 `POST /api/user/register`、当前用户 `GET /api/user/info`
  - [x] SubTask 4.5: 接口逐个自测并追加记录到 `backend/liu_interface.md`

- [x] Task 5: 后台管理接口
  - [x] SubTask 5.1: 产品 CRUD：`GET /api/admin/product/list`、`POST /api/admin/product/add`、`PUT /api/admin/product/:id`、`DELETE /api/admin/product/:id`
  - [x] SubTask 5.2: 分类 CRUD 与用户 CRUD（含搜索、分页）
  - [x] SubTask 5.3: 仪表盘统计 `GET /api/admin/stat/data`（分类产品数量、近 7 天注册数）
  - [x] SubTask 5.4: 全部管理接口挂载鉴权中间件并验证 401 行为

- [x] Task 6: 本地静态资源
  - [x] SubTask 6.1: 生成/准备本地烘焙产品与 banner 图片到 `frontend/images/`
  - [x] SubTask 6.2: 本地图标方案（`frontend/fonts/` 图标字体或 SVG 图标集），全站使用 ≥3 处
  - [x] SubTask 6.3: 下载 ECharts 到 `frontend/js/` 本地引用，确认无 CDN

- [x] Task 7: 前台公共骨架与首页
  - [x] SubTask 7.1: 公共页头/页脚、`css/liu_common.css` 统一风格（PC 端固定版心）
  - [x] SubTask 7.2: `index.html`：banner 轮播（自动播放 + 指示点）、新品标签呼吸动画、canvas 面粉粒子背景
  - [x] SubTask 7.3: 首页「为你推荐」板块调用推荐算法渲染

- [x] Task 8: 列表、搜索与详情页
  - [x] SubTask 8.1: `list.html`：分类筛选、卡片列表、分页、搜索框过滤（Grid 布局）
  - [x] SubTask 8.2: `search.html`：关键词搜索、结果过滤、空状态、搜索历史 localStorage
  - [x] SubTask 8.3: `detail.html`：`URLSearchParams` 取 id 渲染详情、收藏切换、写入浏览历史、相关推荐

- [x] Task 9: 登录、注册与个人中心
  - [x] SubTask 9.1: `login.html` / `register.html`：正则表单校验、提交接口、错误提示
  - [x] SubTask 9.2: `profile.html`：用户信息、收藏列表、浏览历史、退出登录
  - [x] SubTask 9.3: `profile.html` 增加「管理后台」入口卡片，展示 `/admin/index.html` 地址并可跳转

- [x] Task 10: 烘焙课堂页
  - [x] SubTask 10.1: `about.html`：品牌介绍/烘焙知识静态内容 + tab 选项卡切换配方分类

- [x] Task 11: 后台页面与仪表盘
  - [x] SubTask 11.1: `admin/login.html`：管理员登录，成功写入 token
  - [x] SubTask 11.2: 后台公共布局与 token 校验（未登录跳转登录页）
  - [x] SubTask 11.3: `admin/product.html` / `admin/category.html` / `admin/user.html`：列表、搜索、分页、新增、编辑、删除
  - [x] SubTask 11.4: `admin/index.html`：本地 ECharts 两张图表，数据来自统计接口

- [x] Task 12: AI 烘焙配方助手
  - [x] SubTask 12.1: 后端 `POST /api/ai/bakeassistant` 代理调用大模型（OpenAI 兼容协议，读取 .env），异常返回非 0 code
  - [x] SubTask 12.2: `detail.html` 弹窗 UI：按钮防抖、补充提问输入框、loading、结果渲染、关闭与错误提示
  - [x] SubTask 12.3: 自测真实调用与失败分支，截图留存（失败分支已验证；真实调用需在 `backend/.env` 填入 `AI_API_KEY` 后完成）

- [x] Task 13: 文档与提交
  - [x] SubTask 13.1: 更新 `backend/liu_interface.md`、`backend/liu_database.md` 至最终状态
  - [x] SubTask 13.2: 导出数据库 SQL 文件到项目根目录（命名 `24001011127-刘馨月.sql`）
  - [x] SubTask 13.3: `lxy_prompt.md` 按开发指令持续追加（最终 ≥10 条）
  - [x] SubTask 13.4: 全局自查：无 CDN、无 node_modules 入库、文件头注释齐全、详情页 URL 传参
  - [x] SubTask 13.5: 分功能 git commit（遵守 Conventional Commits）

# Task Dependencies

- Task 3 依赖 Task 1、Task 2
- Task 4、Task 5 依赖 Task 3
- Task 7、Task 9 依赖 Task 4
- Task 8 依赖 Task 4、Task 6
- Task 11 依赖 Task 5、Task 6
- Task 12 依赖 Task 3、Task 8
- Task 13 依赖其余全部任务
