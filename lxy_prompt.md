# lxy_prompt.md

开发指令记录（仅追加，不覆盖）

---

## 2026-11-30 10:00 | 大模型：DeepSeek-V4.1-Flash

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 1127
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：123456）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 liu_ 开头
- 每个文件头部包含注释块：
  姓名：刘馨月 | 学号：24001011127 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- lxy_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/liu_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/liu_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

## 2026-11-30 14:00 | 大模型：DeepSeek-V4.1-Flash

请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。

---

## 2026-11-30 14:21 | 大模型：DeepSeek-V4.1-Flash

创建运行后台的bat文件，在根目录下。

---

## 2026-11-30 14:26 | 大模型：DeepSeek-V4.1-Flash

创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码root。

---

## 2026-12-03 09:30 | 大模型：DeepSeek-V4.1-Flash

/spec 完成项目的规划，项自是PC端，项目名称 面包烘焙网站的模仿与制作，管理端首页地址加在我的页面中，

---

## 2026-12-03 09:36 | 大模型：DeepSeek-V4.1-Flash

（规格确认后开始实现）按 .trae/specs/build-bakery-site 下的 spec.md / tasks.md / checklist.md 完成面包烘焙网站全部页面、接口、数据库、AI 助手与后台管理，并保持 liu_ 前缀、本地资源与项目记录文件规范。




---

## 2026-12-03 17:01 | 大模型：DeepSeek-V4.1-Flash

为课程项目「面包烘焙网站（PC 端）」开发前台 8 个页面：index.html 首页（3 张 banner 自动轮播 4s、左右箭头、指示点；分类入口；新品/热销接口渲染；为你推荐；品牌故事；页脚）、list.html 产品列表（读取 URL categoryId、分类切换、每页 8 条、分页、搜索过滤）、detail.html 产品详情（id 解析、大图/价格/分类/原料/烘烤参数/描述/新品标签、localStorage 收藏、浏览历史、相关推荐、AI 烘焙配方助手弹窗）、login.html（用户名 3-20 位字母数字下划线、密码≥6，POST /api/user/login）、register.html（用户名/密码/确认密码/邮箱校验，POST /api/user/register）、profile.html（未登录跳登录、GET /api/user/info、收藏、浏览历史、管理后台入口 /admin/index.html、退出）、search.html（URL kw、GET /api/product/search、结果数、空状态、localStorage 搜索历史）、about.html 烘焙课堂（品牌介绍 + 至少 3 个知识 tab）。
要求：推荐算法 liu_recommend.js（同分类浏览 +5、同分类收藏 +8、≤7 天 +3、7~14 天 +1、>14 天不计，排除 excludeId，分数降序同分随机，返回 4 条）；6 个 JS 效果（轮播、tab、搜索过滤+分页、滚动监听吸顶+返回顶部、本地存储、表单校验）；3 处动画（卡片 hover 0.3s ease、新品标签 1.8s 呼吸、canvas 面粉颗粒背景）；PC 1200px 版心、奶油底 #FBF6EE、棕色 #8B5E3C、焦糖橙 #D98E48、深棕文字 #3B2A20；公共 liu_common.css 与 liu_common.js（liuRequest 自动带 token、非 0 抛错并 console.error）；所有类名/变量/函数 liu_ 前缀；文件头注释；本地资源相对路径；无 CDN；保持 database.html 可用；index.html 不出现 database.html 链接。

---

## 2026-12-03 17:12 | 大模型：DeepSeek-V4.1-Flash

按照面包烘焙项目设计数据库并实现后端接口：数据库 liu_campus_market，建表 liu_category（烘焙分类）、liu_product（烘焙产品）、liu_user（用户，密码用 bcrypt 加密，含 1 个 admin/admin123 管理员），每张表插入不少于 8 条真实烘焙业务测试数据；Express + MVC 分层，端口 1127，接口前缀 /api，统一返回 {code,msg,data}；前台接口包括产品列表（分页 + categoryId 筛选，返回 total/list）、产品详情（id 查询）、产品搜索（关键词 + 分页）、分类列表（含 product_count）、登录、注册、当前用户信息；后台接口包括产品/分类/用户的列表、新增、编辑、删除（均支持关键词搜索与分页）；管理接口全部挂 JWT 鉴权中间件，无 token 返回 code 401，普通用户访问返回 403；另实现仪表盘统计接口（各分类产品数量 + 近 7 天注册用户，缺失日期补 0）；建表与插入 SQL 按执行顺序追加到 backend/liu_database.md，接口说明追加到 backend/liu_interface.md。

---

## 2026-12-03 17:24 | 大模型：DeepSeek-V4.1-Flash

开发后台管理端（frontend/admin/ 下 5 个页面）：admin/login.html 管理员登录（admin/admin123），成功后保存 token 与用户信息并跳转仪表盘；admin/index.html 仪表盘用本地 ECharts 绘制「各分类产品数量」柱状图和「近 7 天注册用户」折线图，数据必须来自 /api/admin/stat/data 接口，禁止写死；admin/product.html、admin/category.html、admin/user.html 分别对产品、分类、用户三个实体实现表格列表、关键词搜索、分页、新增、编辑、删除；公共 liu_admin_common.js 统一封装请求与 token 校验，未登录或 token 失效自动跳回 admin/login.html；后台样式独立 liu_admin.css，左侧导航 + 顶部栏布局，PC 端；所有类名、变量、函数以 liu_ 开头，文件头注释齐全。

---

## 2026-12-03 17:38 | 大模型：DeepSeek-V4.1-Flash

完成 AI 烘焙配方助手与收尾工作：后端新增 POST /api/ai/bakeassistant 代理接口，密钥只放 backend/.env（AI_API_KEY / AI_BASE_URL / AI_MODEL），采用 OpenAI 兼容协议，系统提示词要求按「食材配料 / 烘烤参数 / 烘焙避坑贴士」三段输出，未配置密钥时返回非 0 code 且不崩溃；前端 detail.html 弹窗中增加按钮防抖、补充提问输入框、loading 状态、结果渲染与友好错误提示；最后导出数据库 SQL 到根目录（文件名学号-姓名.sql），核对接口文档与数据库文档，补齐提示词记录到 10 条以上，全局自查无 CDN、无 node_modules、文件头注释齐全，并按功能分多次 git commit 提交。

---

## 2026-12-07 10:20 | 大模型：DeepSeek-V4.1-Flash

更新 readme：补充功能亮点（前台 8 页、后台 CRUD、ECharts 仪表盘、AI 助手、推荐算法、6 个 JS 效果、3 类动画、本地化资源与 liu_ 前缀），目录结构加入数据库导出 SQL 与项目说明文件，本地运行步骤补充 SQL 一键导入、.env 配置说明、database.html 自检入口与后台登录地址。

---

## 2026-12-07 11:05 | 大模型：DeepSeek-V4.1-Flash

登录用户改成 24001011127，密码 123456。

---

## 2026-12-07 11:20 | 大模型：DeepSeek-V4.1-Flash

管理员账号为 lxy24001011127，密码还是 123456。
