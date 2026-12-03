# AGENTS.md

本项目（面包烘焙网站，PC 端）的开发规则，所有代码与文件必须严格遵守。

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（ECharts、Swiper 允许，但必须下载到本地引用）
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont / 本地图标文件
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 1127
  并以 `express.static` 托管 `frontend/` 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`
- 数据库：MySQL（用户名、密码等凭据见下条）
- 数据库凭据与大模型密钥写入 `backend/.env`（数据库变量：`DB_USER`、
  `DB_PASSWORD`、`DB_HOST`、`DB_NAME`；大模型变量：`JWT_SECRET`、`AI_API_KEY`、
  `AI_BASE_URL`、`AI_MODEL`），不得出现在代码或 AGENTS.md 中；
  `.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `liu_` 开头
- 每个文件头部包含注释块：
  姓名：刘馨月 | 学号：24001011127 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `lxy_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `backend/liu_interface.md`：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- `backend/liu_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，
  `code=0` 表示成功，非 0 表示失败

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` /
  `console.error`）
- 新建 HTML 页面后，在页面导航中追加超链接入口；
  文件名包含 `detail` 的页面除外

## 项目页面

- 前台 8 页：`index.html`、`list.html`、`detail.html`、`login.html`、
  `register.html`、`profile.html`、`search.html`、`about.html`
- 后台 5 页：`admin/login.html`、`admin/index.html`、`admin/product.html`、
  `admin/category.html`、`admin/user.html`
- `database.html` 为数据库连接自检工具页，不纳入前台导航
