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
