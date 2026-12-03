# 面包烘焙网站（PC 端）Spec

## Why

按《高级网页设计 I》三级项目要求，将当前占位项目重构为一个完整的 PC 端面包烘焙网站（模仿 + 自制），覆盖 8 个前台页面、3 个后台实体、真实数据库、大模型应用与扩展推荐算法，并满足 20 项评分标准。

## What Changes

- 项目主题由「校园二手交易平台」切换为「面包烘焙网站」，删除旧的占位页面与样式（`frontend/index.html` 首页内容、旧导航卡片）；`frontend/database.html` 保留为数据库连接自检工具，不进入前台导航。
- 新增 8 个前台页面：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`about.html`。
- 新增 5 个后台页面：`admin/login.html`、`admin/index.html`（仪表盘）、`admin/product.html`、`admin/category.html`、`admin/user.html`。
- 新增 3 个数据实体（`liu_product`、`liu_category`、`liu_user`，用户表含 `role` 区分管理员）及对应增删改查、搜索、分页、统计接口。
- 新增登录注册、token 登录态、后台接口鉴权（未登录 401）。
- 新增 AI 烘焙配方智能助手：详情页弹窗 + 后端代理 `POST /api/ai/bakeassistant`，密钥仅存 `backend/.env`。
- 新增烘焙产品加权推荐算法（原生 ES6，基于 localStorage 浏览/收藏记录），用于首页「为你推荐」与详情页「相关推荐」。
- 新增 6 个 JS 效果与 3 处动画（transition / @keyframes / canvas 面粉粒子）。
- 更新 `AGENTS.md`（主题、前缀约定沿用 `liu_`、.env 增加 AI 配置项）、`README.md`、`lxy_prompt.md`、`backend/liu_interface.md`、`backend/liu_database.md`。
- **BREAKING**：现有首页与导航内容被替换；`.env` 新增 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`。

## Impact

- Affected specs：前台展示、数据接口、登录鉴权、后台管理、图表统计、AI 应用、前端动效、项目文档。
- Affected code：`frontend/**`（全部页面与 css/js）、`backend/**`（新增 product/category/user/ai/admin 的 routes、controllers、models）、`AGENTS.md`、`README.md`、`start_backend.bat`（保持可用）。

## ADDED Requirements

### Requirement: 前台 8 个页面

系统 SHALL 提供 PC 端前台 8 个页面：首页、产品列表、产品详情、登录、注册、个人中心、搜索、烘焙课堂（about），每页包含页头、主体、页脚，正确设置 viewport，统一引用公共 CSS。

#### Scenario: 页面完整性与导航
- **WHEN** 用户访问任一前台页面
- **THEN** 页面显示统一页头导航与页脚，可跳转其余页面，控制台无报错

#### Scenario: 个人中心展示管理端入口
- **WHEN** 用户打开 `profile.html`
- **THEN** 页面显示「管理后台」入口卡片，标注后台首页地址 `/admin/index.html` 并可点击跳转

### Requirement: 数据驱动与接口

系统 SHALL 提供不少于 5 个前台接口（列表、详情、搜索、分类、登录、注册、用户信息），响应统一为 `{ code, msg, data }`，列表返回 `total` 与 `list`，详情通过 URL 参数 `id` 加载。

#### Scenario: 列表分页与详情传参
- **WHEN** 用户从 `list.html` 点击某产品
- **THEN** 跳转 `detail.html?id=xx`，详情页用 `URLSearchParams` 解析 id 并调用详情接口渲染，详情内容多于列表项

#### Scenario: 搜索
- **WHEN** 用户在 `search.html` 输入关键词并回车
- **THEN** 展示匹配产品与总数，无结果时给出空状态提示

### Requirement: 登录注册与登录态

系统 SHALL 提供登录、注册页面及接口，表单使用正则校验；密码使用 bcrypt 加密存储；登录成功后返回 token，前端存入 localStorage，刷新保持登录；后台页面与接口校验 token，未登录返回 401 并跳转后台登录页。

#### Scenario: 登录态保持
- **WHEN** 用户登录成功并刷新页面
- **THEN** 仍显示已登录状态与用户名

#### Scenario: 后台鉴权拦截
- **WHEN** 清除 token 后访问 `/api/admin/**` 或后台页面
- **THEN** 接口返回 `code: 401`，页面跳转 `admin/login.html`

### Requirement: 后台 3 实体管理

系统 SHALL 提供产品、分类、用户 3 个实体的列表、关键词搜索、分页、新增、编辑、删除功能，覆盖前台列表与详情主要内容。

#### Scenario: 产品管理
- **WHEN** 管理员在后台新增/编辑/删除产品
- **THEN** 前台列表与详情同步反映变更，操作有成功/失败提示

### Requirement: 仪表盘图表

系统 SHALL 在 `admin/index.html` 使用本地 ECharts 渲染至少 2 张图（各分类产品数量柱状图、近 7 天注册用户折线图），数据来自 `GET /api/admin/stat/data`，禁止写死。

#### Scenario: 图表真实数据
- **WHEN** 管理员新增产品后刷新仪表盘
- **THEN** 分类柱状图数值随之变化

### Requirement: AI 烘焙配方助手

系统 SHALL 在 `detail.html` 提供「AI 生成家庭烘焙配方」按钮，弹窗内可补充提问，请求 `POST /api/ai/bakeassistant`，后端读取 `.env` 中密钥调用大模型并返回配方文本，前端展示 loading 与错误提示，按钮防抖。

#### Scenario: 生成配方
- **WHEN** 用户在产品详情页点击按钮并提交问题
- **THEN** 弹窗展示加载状态，随后渲染包含食材配料、烘烤参数、避坑贴士的回答

#### Scenario: 密钥缺失或调用失败
- **WHEN** 后端未配置密钥或上游超时
- **THEN** 接口返回非 0 `code` 与可读错误信息，前端以红色提示展示，不抛未捕获异常

### Requirement: 个性化推荐算法

系统 SHALL 用原生 ES6 实现 `liuGetRecommend(allProductList, excludeId)`，按类别匹配 +5、同类别收藏 +8、浏览时间衰减（≤7 天 +3、≤14 天 +1）计分，排除当前产品，同分随机，取前 4 条。

#### Scenario: 首页为你推荐
- **WHEN** 用户浏览过某分类产品后回到首页
- **THEN** 「为你推荐」优先展示同分类产品

#### Scenario: 详情页相关推荐
- **WHEN** 打开某产品详情页
- **THEN** 相关推荐不包含当前产品

### Requirement: JS 效果与动画

系统 SHALL 实现不少于 6 个 JS 效果（轮播图、tab 选项卡、搜索过滤/分页、滚动监听、本地存储、表单校验）与不少于 3 处动画（transition 卡片悬停、@keyframes 新品标签呼吸、canvas 面粉粒子）。

#### Scenario: 首页轮播与吸顶导航
- **WHEN** 用户滚动页面或点击轮播指示点
- **THEN** 导航吸顶、返回顶部按钮出现，轮播切换正常

### Requirement: 资源与规范

系统 SHALL 全部资源本地化（图片、图标字体、ECharts），禁止 CDN、Vue/React/jQuery/Bootstrap；语句命名一律 `liu_` 前缀；每个文件头注释含姓名、学号、时间；项目根目录保留 `AGENTS.md` 与 `README.md`。

#### Scenario: 无 CDN 检查
- **WHEN** 全局检索 `http://` / `https://` 外链引用
- **THEN** 页面资源引用均为相对路径，仅接口请求使用相对 `/api`

### Requirement: 开发记录文件

系统 SHALL 维护 `lxy_prompt.md`（≥10 条，含时间、提示词全文、模型）、`backend/liu_interface.md`（路径、方法、请求/响应示例）、`backend/liu_database.md`（按顺序记录 SQL 与测试数据，可据此重建库）。

#### Scenario: 数据库可重建
- **WHEN** 在新机器按 `liu_database.md` 依次执行 SQL
- **THEN** 三张表及每表 ≥8 条测试数据被完整创建

## MODIFIED Requirements

### Requirement: 项目规则与凭据管理

`AGENTS.md` 保留原有目录、端口 1127、`liu_` 前缀、记录文件、统一响应格式规则；项目主题更新为面包烘焙网站；`backend/.env` 变量在原有 4 个数据库变量基础上增加 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`，且 `.env` 继续被 `.gitignore` 排除。

## REMOVED Requirements

### Requirement: 校园二手交易平台占位内容

**Reason**：课程项目主题已确定为面包烘焙网站。
**Migration**：首页与导航卡片替换为烘焙站内容；`database.html` 保留独立数据库自检工具，但不作为前台 8 页之一。
