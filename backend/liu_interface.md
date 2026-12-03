# liu_interface.md

姓名：刘馨月 | 学号：24001011127 | 大模型：DeepSeek-V4.1-Flash

接口文档（仅追加，不覆盖）。统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。

---

## 1. 服务健康检查

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:1127/api/health`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "server": "ok",
    "database": true,
    "timestamp": 1796025840440
  }
}
```

- 修改时间：2026-11-30 14:04

---

## 2. 项目基本信息

- 接口路径：`/api/project-info`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:1127/api/project-info`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取项目信息成功",
  "data": {
    "name": "校园二手交易平台",
    "category": "自选",
    "owner": "刘馨月",
    "studentId": "24001011127",
    "techStack": ["HTML", "CSS", "JavaScript", "Node.js", "Express", "MySQL"]
  }
}
```

- 修改时间：2026-11-30 14:04

---

## 3. 接口不存在（统一 404）

- 接口路径：`/api/*`（未匹配的任意接口）
- HTTP 方法：任意
- 请求参数：无
- 请求示例：`GET http://localhost:1127/api/not-exist`
- 响应格式（含示例）：

```json
{
  "code": 404,
  "msg": "接口不存在",
  "data": null
}
```

- 修改时间：2026-11-30 14:04

---

## 4. 测试数据库连接

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例）：

```json
{
  "user": "root",
  "password": "root"
}
```

- 请求示例：`POST http://localhost:1127/api/database/test`
- 响应格式（含示例）：

成功：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "database": "liu_campus_market",
    "version": "8.0.12",
    "tableCount": 0
  }
}
```

账号或密码错误：

```json
{
  "code": 1001,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

用户名或密码为空：

```json
{
  "code": 400,
  "msg": "用户名和密码不能为空",
  "data": null
}
```

- 修改时间：2026-11-30 14:30

---

## 5. 前台产品接口

### 5.1 产品分页列表

- 接口路径：`/api/product/list`
- HTTP 方法：`GET`
- 请求参数（query，含示例）：`page` 页码默认 1、`size` 每页数量默认 8（最大 100）、`categoryId` 分类 id（可空，空表示全部）
- 请求示例：`GET http://localhost:1127/api/product/list?page=1&size=8&categoryId=`
- 响应格式（含示例，按 id 倒序）：

```json
{
  "code": 0,
  "msg": "获取产品列表成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 10,
        "name": "巧克力软欧",
        "cover_img": "images/product-10.jpg",
        "price": 24,
        "category_id": 5,
        "category_name": "软欧包",
        "material": "高筋面粉、可可粉、巧克力豆、淡奶油",
        "bake_temp": "上下火180℃，22分钟",
        "description": "可可面团中包裹耐烤巧克力豆，浓郁微苦，回温后口感更佳。",
        "is_new": 1,
        "create_time": "2026-12-02 09:35:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### 5.2 产品详情

- 接口路径：`/api/product/detail`
- HTTP 方法：`GET`
- 请求参数（query，含示例）：`id` 产品 id，如 `?id=1`
- 请求示例：`GET http://localhost:1127/api/product/detail?id=1`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取产品详情成功",
  "data": {
    "id": 1,
    "name": "牛角可颂",
    "cover_img": "images/product-1.jpg",
    "price": 18,
    "category_id": 1,
    "category_name": "法式可颂",
    "material": "高筋面粉、片状黄油、酵母、牛奶",
    "bake_temp": "上下火200℃，18分钟",
    "description": "层层酥脆的法式经典可颂，采用 27 层折叠工艺，黄油香气浓郁，出炉后表皮金黄。",
    "is_new": 1,
    "create_time": "2026-11-25 09:10:00"
  }
}
```

产品不存在：

```json
{
  "code": 404,
  "msg": "产品不存在",
  "data": null
}
```

- 修改时间：2026-12-03 16:50

### 5.3 产品搜索

- 接口路径：`/api/product/search`
- HTTP 方法：`GET`
- 请求参数（query，含示例）：`kw` 关键词（匹配 name/material/description）、`page`、`size`
- 请求示例：`GET http://localhost:1127/api/product/search?kw=吐司&page=1&size=8`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "搜索产品成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 4,
        "name": "生吐司",
        "cover_img": "images/product-4.jpg",
        "price": 22,
        "category_id": 3,
        "category_name": "日式吐司",
        "material": "北海道高筋粉、淡奶油、蜂蜜、黄油",
        "bake_temp": "上下火180℃，35分钟",
        "description": "日式生吐司，添加淡奶油与蜂蜜，组织细腻拉丝，直接撕着吃也很柔软。",
        "is_new": 1,
        "create_time": "2026-11-27 08:40:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### 5.4 分类列表

- 接口路径：`/api/category/list`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:1127/api/category/list`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "list": [
      { "id": 1, "cat_name": "法式可颂", "sort": 1, "product_count": 1 },
      { "id": 4, "cat_name": "贝果", "sort": 4, "product_count": 1 }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

---

## 6. 用户接口

### 6.1 用户登录

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例）：

```json
{ "username": "admin", "password": "admin123" }
```

- 请求示例：`POST http://localhost:1127/api/user/login`
- 响应格式（含示例），token 有效期 2 小时：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "username": "admin", "email": "admin@liubake.com", "role": "admin" }
  }
}
```

用户名或密码错误：

```json
{ "code": 1001, "msg": "用户名或密码错误", "data": null }
```

- 修改时间：2026-12-03 16:50

### 6.2 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例）：用户名 3-20 位字母数字下划线、密码 ≥6 位、邮箱格式校验

```json
{ "username": "newuser01", "password": "abc123456", "email": "newuser01@test.com" }
```

- 请求示例：`POST http://localhost:1127/api/user/register`
- 响应格式（含示例），新用户 role 固定为 user：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": { "id": 9, "username": "newuser01" }
}
```

用户名已存在：

```json
{ "code": 1002, "msg": "用户名已存在", "data": null }
```

参数校验失败：

```json
{ "code": 400, "msg": "用户名需为 3-20 位字母、数字或下划线", "data": null }
```

- 修改时间：2026-12-03 16:50

### 6.3 获取当前登录用户信息

- 接口路径：`/api/user/info`
- HTTP 方法：`GET`
- 请求参数：无；请求头必须携带 `Authorization: Bearer <token>`
- 请求示例：`GET http://localhost:1127/api/user/info`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取用户信息成功",
  "data": {
    "id": 1,
    "username": "admin",
    "email": "admin@liubake.com",
    "role": "admin",
    "create_time": "2026-11-20 09:00:00"
  }
}
```

未登录或 token 失效：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 修改时间：2026-12-03 16:50

---

## 7. 后台管理接口

说明：以下接口全部需要请求头 `Authorization: Bearer <token>` 且账号角色为 `admin`。
缺失/失效 token 返回 `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`；
非管理员返回 `{ "code": 403, "msg": "无管理员权限", "data": null }`。

### 7.1 后台产品列表

- 接口路径：`/api/admin/product/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`、`size`、`kw`（匹配产品名称，可空）
- 请求示例：`GET http://localhost:1127/api/admin/product/list?page=1&size=8&kw=`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取产品列表成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 10,
        "name": "巧克力软欧",
        "cover_img": "images/product-10.jpg",
        "price": 24,
        "category_id": 5,
        "category_name": "软欧包",
        "material": "高筋面粉、可可粉、巧克力豆、淡奶油",
        "bake_temp": "上下火180℃，22分钟",
        "description": "可可面团中包裹耐烤巧克力豆，浓郁微苦，回温后口感更佳。",
        "is_new": 1,
        "create_time": "2026-12-02 09:35:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### 7.2 新增产品

- 接口路径：`/api/admin/product/add`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例；name、price 必填）：

```json
{
  "name": "测试黑麦面包",
  "cover_img": "images/product-1.jpg",
  "price": 19.9,
  "category_id": 2,
  "material": "黑麦粉、高筋面粉、海盐",
  "bake_temp": "上下火200℃，25分钟",
  "description": "自动化测试用黑麦面包",
  "is_new": 1
}
```

- 请求示例：`POST http://localhost:1127/api/admin/product/add`
- 响应格式（含示例），返回新增后的完整产品对象：

```json
{
  "code": 0,
  "msg": "新增产品成功",
  "data": {
    "id": 11,
    "name": "测试黑麦面包",
    "cover_img": "images/product-1.jpg",
    "price": 19.9,
    "category_id": 2,
    "category_name": "欧式硬欧",
    "material": "黑麦粉、高筋面粉、海盐",
    "bake_temp": "上下火200℃，25分钟",
    "description": "自动化测试用黑麦面包",
    "is_new": 1,
    "create_time": "2026-12-03 16:50:00"
  }
}
```

参数错误：

```json
{ "code": 400, "msg": "产品名称不能为空", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.3 修改产品

- 接口路径：`/api/admin/product/:id`
- HTTP 方法：`PUT`
- 请求参数（`application/json`，含示例；字段均可选，只更新传入字段）：

```json
{ "price": 12.5 }
```

- 请求示例：`PUT http://localhost:1127/api/admin/product/11`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "修改产品成功",
  "data": {
    "id": 11,
    "name": "测试黑麦面包",
    "cover_img": "images/product-1.jpg",
    "price": 12.5,
    "category_id": 2,
    "category_name": "欧式硬欧",
    "material": "黑麦粉、高筋面粉、海盐",
    "bake_temp": "上下火200℃，25分钟",
    "description": "自动化测试用黑麦面包",
    "is_new": 1,
    "create_time": "2026-12-03 16:50:00"
  }
}
```

产品不存在：

```json
{ "code": 404, "msg": "产品不存在", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.4 删除产品

- 接口路径：`/api/admin/product/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 请求示例：`DELETE http://localhost:1127/api/admin/product/11`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "删除产品成功",
  "data": { "id": 11 }
}
```

产品不存在：

```json
{ "code": 404, "msg": "产品不存在", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.5 后台分类列表

- 接口路径：`/api/admin/category/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`、`size`、`kw`（匹配分类名称，可空）
- 请求示例：`GET http://localhost:1127/api/admin/category/list?page=1&size=8&kw=`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "total": 8,
    "list": [
      { "id": 1, "cat_name": "法式可颂", "sort": 1, "product_count": 1 },
      { "id": 2, "cat_name": "欧式硬欧", "sort": 2, "product_count": 2 }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### 7.6 新增分类

- 接口路径：`/api/admin/category/add`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例；cat_name 必填，sort 默认 0）：

```json
{ "cat_name": "测试分类", "sort": 99 }
```

- 请求示例：`POST http://localhost:1127/api/admin/category/add`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "新增分类成功",
  "data": { "id": 9, "cat_name": "测试分类", "sort": 99 }
}
```

- 修改时间：2026-12-03 16:50

### 7.7 修改分类

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`PUT`
- 请求参数（`application/json`，含示例）：

```json
{ "cat_name": "测试分类改", "sort": 98 }
```

- 请求示例：`PUT http://localhost:1127/api/admin/category/9`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "修改分类成功",
  "data": { "id": 9, "cat_name": "测试分类改", "sort": 98 }
}
```

分类不存在：

```json
{ "code": 404, "msg": "分类不存在", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.8 删除分类

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 请求示例：`DELETE http://localhost:1127/api/admin/category/9`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "删除分类成功",
  "data": { "id": 9 }
}
```

该分类下仍有产品：

```json
{ "code": 400, "msg": "该分类下存在 1 个产品，无法删除", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.9 后台用户列表

- 接口路径：`/api/admin/user/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`、`size`、`kw`（匹配用户名/邮箱，可空）
- 请求示例：`GET http://localhost:1127/api/admin/user/list?page=1&size=8&kw=`
- 响应格式（含示例，绝不返回 password 字段）：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "username": "admin",
        "email": "admin@liubake.com",
        "role": "admin",
        "create_time": "2026-11-20 09:00:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

### 7.10 后台新增用户

- 接口路径：`/api/admin/user/add`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例；密码由 bcrypt 加密存储，role 默认 user）：

```json
{ "username": "testuser01", "password": "123456", "email": "testuser01@test.com", "role": "user" }
```

- 请求示例：`POST http://localhost:1127/api/admin/user/add`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "新增用户成功",
  "data": {
    "id": 9,
    "username": "testuser01",
    "email": "testuser01@test.com",
    "role": "user",
    "create_time": "2026-12-03 16:50:00"
  }
}
```

用户名重复 / 参数错误：

```json
{ "code": 1002, "msg": "用户名已存在", "data": null }
```

```json
{ "code": 400, "msg": "密码长度不能少于 6 位", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.11 后台修改用户

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`PUT`
- 请求参数（`application/json`，含示例；password 为空字符串或省略时不修改密码）：

```json
{ "email": "testuser01@new.com", "password": "" }
```

- 请求示例：`PUT http://localhost:1127/api/admin/user/9`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "修改用户成功",
  "data": {
    "id": 9,
    "username": "testuser01",
    "email": "testuser01@new.com",
    "role": "user",
    "create_time": "2026-12-03 16:50:00"
  }
}
```

用户不存在：

```json
{ "code": 404, "msg": "用户不存在", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.12 后台删除用户

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 请求示例：`DELETE http://localhost:1127/api/admin/user/9`
- 响应格式（含示例）：

```json
{
  "code": 0,
  "msg": "删除用户成功",
  "data": { "id": 9 }
}
```

删除当前登录管理员自己：

```json
{ "code": 400, "msg": "不能删除当前登录的管理员账号", "data": null }
```

- 修改时间：2026-12-03 16:50

### 7.13 后台统计数据

- 接口路径：`/api/admin/stat/data`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://localhost:1127/api/admin/stat/data`
- 响应格式（含示例；registerStat 固定返回最近 7 天，缺失日期补 0，均来自 SQL 统计）：

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "categoryStat": [
      { "name": "法式可颂", "value": 1 },
      { "name": "欧式硬欧", "value": 2 }
    ],
    "registerStat": [
      { "date": "2026-11-27", "value": 2 },
      { "date": "2026-11-28", "value": 1 },
      { "date": "2026-11-29", "value": 1 },
      { "date": "2026-11-30", "value": 0 },
      { "date": "2026-12-01", "value": 1 },
      { "date": "2026-12-02", "value": 2 },
      { "date": "2026-12-03", "value": 0 }
    ]
  }
}
```

- 修改时间：2026-12-03 16:50

---

## 8. AI 烘焙配方助手

- 接口路径：`/api/ai/bakeassistant`
- HTTP 方法：`POST`
- 请求参数（`application/json`，含示例；userQuestion 可空）：

```json
{ "productName": "牛角可颂", "userQuestion": "没有黄油可以用什么替代？" }
```

- 请求示例：`POST http://localhost:1127/api/ai/bakeassistant`
- 响应格式（含示例），后端调用 OpenAI 兼容接口，60 秒超时：

```json
{
  "code": 0,
  "msg": "获取烘焙配方成功",
  "data": {
    "aiAnswer": "食材配料：高筋面粉 250g、片状黄油 150g、牛奶 130ml、酵母 3g、糖 25g、盐 4g。烘烤参数：上下火 200℃ 预热 15 分钟，烘烤 18 分钟。烘焙避坑贴士：黄油片需保持冷藏状态，折叠时避免融化；发酵温度不超过 28℃。"
  }
}
```

后端未配置密钥：

```json
{ "code": 1002, "msg": "后端尚未配置大模型密钥", "data": null }
```

上游错误或超时：

```json
{ "code": 1003, "msg": "AI 服务暂时不可用：请求超时", "data": null }
```

产品名称为空：

```json
{ "code": 400, "msg": "产品名称不能为空", "data": null }
```

- 修改时间：2026-12-03 16:50
