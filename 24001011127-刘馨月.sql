-- MySQL dump 10.13  Distrib 8.0.12, for Win64 (x86_64)
--
-- Host: localhost    Database: liu_campus_market
-- ------------------------------------------------------
-- Server version	8.0.12

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
 SET NAMES utf8mb4 ;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `liu_category`
--

DROP TABLE IF EXISTS `liu_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
 SET character_set_client = utf8mb4 ;
CREATE TABLE `liu_category` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `cat_name` varchar(50) NOT NULL COMMENT '分类名称',
  `sort` int(11) NOT NULL DEFAULT '0' COMMENT '排序值，越小越靠前',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='烘焙产品分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_category`
--

LOCK TABLES `liu_category` WRITE;
/*!40000 ALTER TABLE `liu_category` DISABLE KEYS */;
INSERT INTO `liu_category` VALUES (1,'法式可颂',1),(2,'欧式硬欧',2),(3,'日式吐司',3),(4,'贝果',4),(5,'软欧包',5),(6,'碱水面包',6),(7,'甜面包',7),(8,'披萨',8);
/*!40000 ALTER TABLE `liu_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_product`
--

DROP TABLE IF EXISTS `liu_product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
 SET character_set_client = utf8mb4 ;
CREATE TABLE `liu_product` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '产品主键',
  `name` varchar(100) NOT NULL COMMENT '产品名称',
  `cover_img` varchar(255) DEFAULT NULL COMMENT '封面图相对路径',
  `price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '价格（元）',
  `category_id` int(11) DEFAULT NULL COMMENT '所属分类 id',
  `material` varchar(255) DEFAULT NULL COMMENT '主要原料',
  `bake_temp` varchar(50) DEFAULT NULL COMMENT '烘烤参数',
  `description` text COMMENT '产品描述',
  `is_new` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否新品：1 是 0 否',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='烘焙产品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_product`
--

LOCK TABLES `liu_product` WRITE;
/*!40000 ALTER TABLE `liu_product` DISABLE KEYS */;
INSERT INTO `liu_product` VALUES (1,'牛角可颂','images/product-1.jpg',18.00,1,'高筋面粉、片状黄油、酵母、牛奶','上下火200℃，18分钟','层层酥脆的法式经典可颂，采用 27 层折叠工艺，黄油香气浓郁，出炉后表皮金黄。',1,'2026-11-25 09:10:00'),(2,'原味贝果','images/product-2.jpg',12.00,4,'高筋面粉、水、酵母、麦芽糖','上火220℃/下火200℃，16分钟','先煮后烤的纽约式贝果，外皮有嚼劲、内里柔软，适合夹入奶油奶酪。',0,'2026-11-25 09:20:00'),(3,'全麦欧包','images/product-3.jpg',26.00,2,'全麦粉、高筋面粉、天然酵种、海盐','250℃，蒸汽烘烤25分钟','天然酵种低温发酵 18 小时，麦香醇厚、外壳硬脆，低糖低油的健康之选。',0,'2026-11-26 10:05:00'),(4,'生吐司','images/product-4.jpg',22.00,3,'北海道高筋粉、淡奶油、蜂蜜、黄油','上下火180℃，35分钟','日式生吐司，添加淡奶油与蜂蜜，组织细腻拉丝，直接撕着吃也很柔软。',1,'2026-11-27 08:40:00'),(5,'碱水结','images/product-5.jpg',15.00,6,'高筋面粉、碱水、黄油、海盐','上下火200℃，15分钟','德式碱水面包，表皮深棕发亮、带独特碱香，粗盐粒提升风味层次。',0,'2026-11-28 11:15:00'),(6,'红豆软欧','images/product-6.jpg',20.00,5,'高筋面粉、红豆馅、淡奶油、酵母','上下火180℃，20分钟','柔软软欧包裹自煮蜜红豆，甜度适中，是下午茶的人气单品。',0,'2026-11-28 16:30:00'),(7,'经典法棍','images/product-7.jpg',16.00,2,'法国T65面粉、水、酵母、盐','230℃，25分钟','仅用面粉、水、盐和酵母，长时间发酵形成不规则气孔，外脆内韧。',0,'2026-11-30 09:00:00'),(8,'肉桂卷','images/product-8.jpg',14.00,7,'高筋面粉、肉桂粉、红糖、黄油','上下火190℃，18分钟','北欧风味肉桂卷，红糖肉桂馅卷入面团，表面淋上薄薄糖霜。',1,'2026-12-01 10:20:00'),(9,'芝士披萨','images/product-9.jpg',32.00,8,'高筋面粉、马苏里拉芝士、番茄酱、意式香肠','上下火220℃，12分钟','手工揉制薄底披萨，铺满马苏里拉芝士与意式香肠，拉丝效果十足。',0,'2026-12-01 15:45:00'),(10,'巧克力软欧','images/product-10.jpg',24.00,5,'高筋面粉、可可粉、巧克力豆、淡奶油','上下火180℃，22分钟','可可面团中包裹耐烤巧克力豆，浓郁微苦，回温后口感更佳。',1,'2026-12-02 09:35:00');
/*!40000 ALTER TABLE `liu_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liu_user`
--

DROP TABLE IF EXISTS `liu_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
 SET character_set_client = utf8mb4 ;
CREATE TABLE `liu_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liu_user`
--

LOCK TABLES `liu_user` WRITE;
/*!40000 ALTER TABLE `liu_user` DISABLE KEYS */;
INSERT INTO `liu_user` VALUES (1,'lxy24001011127','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','admin@liubake.com','admin','2026-11-20 09:00:00'),(2,'24001011127','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','xiaoming@163.com','user','2026-11-27 09:12:00'),(3,'liuxinyue','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','liuxinyue@qq.com','user','2026-11-27 14:26:00'),(4,'zhangwei','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','zhangwei@126.com','user','2026-11-28 10:05:00'),(5,'wangfang','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','wangfang@163.com','user','2026-11-29 16:48:00'),(6,'chenjing','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','chenjing@gmail.com','user','2026-12-01 11:30:00'),(7,'sunhao','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','sunhao@qq.com','user','2026-12-02 14:12:00'),(8,'liyang','$2b$10$lR3j1x3dsaUovfH11hymTuliBNwHcmeuYT7ScI5JjJRa5F1oWuTaS','liyang@126.com','user','2026-12-02 19:55:00');
/*!40000 ALTER TABLE `liu_user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 16:11:43
