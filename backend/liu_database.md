# liu_database.md

姓名：刘馨月 | 学号：24001011127 | 大模型：DeepSeek-V4.1-Flash

数据库脚本记录（仅追加，不覆盖）。按执行顺序执行以下 SQL 即可在新机器上重建数据库。

---

## 1. 创建数据库

执行时间：2026-11-30 14:04

```sql
CREATE DATABASE IF NOT EXISTS liu_campus_market
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

## 2. 创建数据表（执行时间：2026-12-03 16:40）

```sql
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS liu_category (
  id INT NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  cat_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='烘焙产品分类表';

CREATE TABLE IF NOT EXISTS liu_product (
  id INT NOT NULL AUTO_INCREMENT COMMENT '产品主键',
  name VARCHAR(100) NOT NULL COMMENT '产品名称',
  cover_img VARCHAR(255) DEFAULT NULL COMMENT '封面图相对路径',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '价格（元）',
  category_id INT DEFAULT NULL COMMENT '所属分类 id',
  material VARCHAR(255) DEFAULT NULL COMMENT '主要原料',
  bake_temp VARCHAR(50) DEFAULT NULL COMMENT '烘烤参数',
  description TEXT COMMENT '产品描述',
  is_new TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否新品：1 是 0 否',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_category_id (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='烘焙产品表';

CREATE TABLE IF NOT EXISTS liu_user (
  id INT NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  username VARCHAR(50) NOT NULL COMMENT '用户名',
  password VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

---

## 3. 插入分类测试数据（执行时间：2026-12-03 16:40）

```sql
INSERT INTO liu_category (id, cat_name, sort) VALUES
(1, '法式可颂', 1),
(2, '欧式硬欧', 2),
(3, '日式吐司', 3),
(4, '贝果', 4),
(5, '软欧包', 5),
(6, '碱水面包', 6),
(7, '甜面包', 7),
(8, '披萨', 8);
```

---

## 4. 插入产品测试数据（执行时间：2026-12-03 16:40）

```sql
INSERT INTO liu_product (id, name, cover_img, price, category_id, material, bake_temp, description, is_new, create_time) VALUES
(1, '牛角可颂', 'images/product-1.jpg', 18.00, 1, '高筋面粉、片状黄油、酵母、牛奶', '上下火200℃，18分钟', '层层酥脆的法式经典可颂，采用 27 层折叠工艺，黄油香气浓郁，出炉后表皮金黄。', 1, '2026-11-25 09:10:00'),
(2, '原味贝果', 'images/product-2.jpg', 12.00, 4, '高筋面粉、水、酵母、麦芽糖', '上火220℃/下火200℃，16分钟', '先煮后烤的纽约式贝果，外皮有嚼劲、内里柔软，适合夹入奶油奶酪。', 0, '2026-11-25 09:20:00'),
(3, '全麦欧包', 'images/product-3.jpg', 26.00, 2, '全麦粉、高筋面粉、天然酵种、海盐', '250℃，蒸汽烘烤25分钟', '天然酵种低温发酵 18 小时，麦香醇厚、外壳硬脆，低糖低油的健康之选。', 0, '2026-11-26 10:05:00'),
(4, '生吐司', 'images/product-4.jpg', 22.00, 3, '北海道高筋粉、淡奶油、蜂蜜、黄油', '上下火180℃，35分钟', '日式生吐司，添加淡奶油与蜂蜜，组织细腻拉丝，直接撕着吃也很柔软。', 1, '2026-11-27 08:40:00'),
(5, '碱水结', 'images/product-5.jpg', 15.00, 6, '高筋面粉、碱水、黄油、海盐', '上下火200℃，15分钟', '德式碱水面包，表皮深棕发亮、带独特碱香，粗盐粒提升风味层次。', 0, '2026-11-28 11:15:00'),
(6, '红豆软欧', 'images/product-6.jpg', 20.00, 5, '高筋面粉、红豆馅、淡奶油、酵母', '上下火180℃，20分钟', '柔软软欧包裹自煮蜜红豆，甜度适中，是下午茶的人气单品。', 0, '2026-11-28 16:30:00'),
(7, '经典法棍', 'images/product-7.jpg', 16.00, 2, '法国T65面粉、水、酵母、盐', '230℃，25分钟', '仅用面粉、水、盐和酵母，长时间发酵形成不规则气孔，外脆内韧。', 0, '2026-11-30 09:00:00'),
(8, '肉桂卷', 'images/product-8.jpg', 14.00, 7, '高筋面粉、肉桂粉、红糖、黄油', '上下火190℃，18分钟', '北欧风味肉桂卷，红糖肉桂馅卷入面团，表面淋上薄薄糖霜。', 1, '2026-12-01 10:20:00'),
(9, '芝士披萨', 'images/product-9.jpg', 32.00, 8, '高筋面粉、马苏里拉芝士、番茄酱、意式香肠', '上下火220℃，12分钟', '手工揉制薄底披萨，铺满马苏里拉芝士与意式香肠，拉丝效果十足。', 0, '2026-12-01 15:45:00'),
(10, '巧克力软欧', 'images/product-10.jpg', 24.00, 5, '高筋面粉、可可粉、巧克力豆、淡奶油', '上下火180℃，22分钟', '可可面团中包裹耐烤巧克力豆，浓郁微苦，回温后口感更佳。', 1, '2026-12-02 09:35:00');
```

---

## 5. 插入用户测试数据（执行时间：2026-12-03 16:40）

说明：password 字段存储 bcryptjs 生成的哈希（盐值 10），不可直接使用明文登录。
测试账号明文密码（仅供验收）：
- `admin` / `admin123`（管理员，role=admin）
- `xiaoming` / `123456`（普通用户，role=user）
- 其余用户 `liuxinyue`、`zhangwei`、`wangfang`、`chenjing`、`sunhao`、`liyang` 明文密码均为 `123456`

```sql
INSERT INTO liu_user (id, username, password, email, role, create_time) VALUES
(1, 'admin', '$2b$10$cBjvxhitschjBOp5LRzW4.m0qgmauyNmR9Kw7u6TWoOG9Rlc8dFfq', 'admin@liubake.com', 'admin', '2026-11-20 09:00:00'),
(2, 'xiaoming', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'xiaoming@163.com', 'user', '2026-11-27 09:12:00'),
(3, 'liuxinyue', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'liuxinyue@qq.com', 'user', '2026-11-27 14:26:00'),
(4, 'zhangwei', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'zhangwei@126.com', 'user', '2026-11-28 10:05:00'),
(5, 'wangfang', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'wangfang@163.com', 'user', '2026-11-29 16:48:00'),
(6, 'chenjing', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'chenjing@gmail.com', 'user', '2026-12-01 11:30:00'),
(7, 'sunhao', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'sunhao@qq.com', 'user', '2026-12-02 14:12:00'),
(8, 'liyang', '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS', 'liyang@126.com', 'user', '2026-12-02 19:55:00');
```

---

## 6. 重建后校验（执行时间：2026-12-03 16:45）

```sql
SELECT COUNT(*) AS category_count FROM liu_category;
SELECT COUNT(*) AS product_count FROM liu_product;
SELECT COUNT(*) AS user_count FROM liu_user;

SELECT c.cat_name, COUNT(p.id) AS product_count
FROM liu_category c
LEFT JOIN liu_product p ON p.category_id = c.id
GROUP BY c.id, c.cat_name, c.sort
ORDER BY c.sort ASC, c.id ASC;
```

预期结果：`category_count=8`、`product_count=10`、`user_count=8`。

---

## 7. 修改普通测试用户登录名（执行时间：2026-12-07 11:05）

说明：将 id=2 的普通用户登录名由 `xiaoming` 改为学号 `24001011127`，密码仍为 `123456`（bcrypt 哈希不变）。

```sql
UPDATE liu_user SET username = '24001011127' WHERE id = 2;
```

---

## 8. 修改管理员账号（执行时间：2026-12-07 11:20）

说明：将 id=1 的管理员用户名改为 `lxy24001011127`，密码改为 `123456`（复用 bcrypt 哈希，role 仍为 admin）。

```sql
UPDATE liu_user
SET username = 'lxy24001011127',
    password = '$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS'
WHERE id = 1;
```

---
