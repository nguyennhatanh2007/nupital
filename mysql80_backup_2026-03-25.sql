-- MySQL dump 10.13  Distrib 8.0.45, for Linux (x86_64)
--
-- Host: localhost    Database: mysql80
-- ------------------------------------------------------
-- Server version	8.0.45-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `BankQrInfo`
--

DROP TABLE IF EXISTS `BankQrInfo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `BankQrInfo` (
  `id` int NOT NULL AUTO_INCREMENT,
  `weddingId` int NOT NULL,
  `bankName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `accountNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ownerName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `qrImage` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `groomBankName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `groomAccountNumber` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `groomOwnerName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `groomQrImage` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brideBankName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brideAccountNumber` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brideOwnerName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brideQrImage` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `BankQrInfo_weddingId_key` (`weddingId`),
  CONSTRAINT `BankQrInfo_weddingId_fkey` FOREIGN KEY (`weddingId`) REFERENCES `Wedding` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BankQrInfo`
--

LOCK TABLES `BankQrInfo` WRITE;
/*!40000 ALTER TABLE `BankQrInfo` DISABLE KEYS */;
INSERT INTO `BankQrInfo` VALUES (1,1,'TPBANK','41810051995','Đỗ Quốc Đạt','/uploads/1774164072235-img_9745-orig.jpg','TPBANK','41810051995','Đỗ Quốc Đạt','/uploads/1774164072235-img_9745-orig.jpg','TCB','19027288527020','Tạ Thị Minh Ngọc','/uploads/1774152814193-z7645539507105_1bc557d720155363cbbd19ec8fd8a751-orig.jpg');
/*!40000 ALTER TABLE `BankQrInfo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `FriendMessage`
--

DROP TABLE IF EXISTS `FriendMessage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `FriendMessage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `weddingId` int DEFAULT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `FriendMessage_weddingId_createdAt_idx` (`weddingId`,`createdAt`),
  CONSTRAINT `FriendMessage_weddingId_fkey` FOREIGN KEY (`weddingId`) REFERENCES `Wedding` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `FriendMessage`
--

LOCK TABLES `FriendMessage` WRITE;
/*!40000 ALTER TABLE `FriendMessage` DISABLE KEYS */;
INSERT INTO `FriendMessage` VALUES (1,NULL,'Điệp','Chúc mừng hạnh phúc hai bạn <3','2026-03-22 06:25:16.797'),(2,NULL,'Việt','Chúc bạn sớm sinh quý tử 👌🏻','2026-03-22 07:13:19.024'),(3,NULL,'Em Huyền','Chúc anh chị trăm năm hạnh phúc 🫰🏻🫶','2026-03-23 01:22:12.220'),(4,NULL,'Em Thu Hà (Jasmine)','Chúc mừng Anh Chị. \nChúc Anh chị Mãi Hạnh phúc\n❤️❤️❤️ Mãi Yêu❤️❤️❤️','2026-03-23 05:12:26.562');
/*!40000 ALTER TABLE `FriendMessage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `LoveStoryEvent`
--

DROP TABLE IF EXISTS `LoveStoryEvent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `LoveStoryEvent` (
  `id` int NOT NULL AUTO_INCREMENT,
  `weddingId` int NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `eventDate` datetime(3) NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `LoveStoryEvent_weddingId_order_idx` (`weddingId`,`order`),
  CONSTRAINT `LoveStoryEvent_weddingId_fkey` FOREIGN KEY (`weddingId`) REFERENCES `Wedding` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=365 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `LoveStoryEvent`
--

LOCK TABLES `LoveStoryEvent` WRITE;
/*!40000 ALTER TABLE `LoveStoryEvent` DISABLE KEYS */;
INSERT INTO `LoveStoryEvent` VALUES (361,1,'First Meet','2022-04-10 00:00:00.000','Giữa thế giới rộng lớn , chúng ta tìm thấy nhau 👫','/uploads/1774150575185-z7645401071446_dc1cc115c243baab4a0c60c34d541b85-orig.jpg',1),(362,1,'First date','2025-10-03 00:00:00.000','\"Cùng nhau\" là một từ rất lãng man  👩‍❤️‍👨','/uploads/1774151364949-z7645476031313_f1ef69bad63bd5a543ed14927d8ec6c5-orig.jpg',2),(363,1,'The first concert','2025-11-09 00:00:00.000','\" Không cần hoàn hảo , chỉ cần ở bên đúng người \"  🎶','/uploads/1774151125721-z7645459219021_586486dfacb32f3401f55b503a736a99-orig.jpg',3),(364,1,'Engagement day','2026-01-18 00:00:00.000','* Nhân danh tình yêu , cùng nhau đi hết quãng đời còn lại 🤵❤️👰‍♀️\"','/uploads/1774151142888-z7645426550231_5cc35f8ec6ea264db50bb1a97d22e2d0-orig.jpg',4);
/*!40000 ALTER TABLE `LoveStoryEvent` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Wedding`
--

DROP TABLE IF EXISTS `Wedding`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Wedding` (
  `id` int NOT NULL AUTO_INCREMENT,
  `brideName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `groomName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `groomBio` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `brideBio` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `weddingDate` datetime(3) NOT NULL,
  `location` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `heroImage` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '/images/cover_bg_1.jpg',
  `groomImage` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brideImage` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gallery` json NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Wedding`
--

LOCK TABLES `Wedding` WRITE;
/*!40000 ALTER TABLE `Wedding` DISABLE KEYS */;
INSERT INTO `Wedding` VALUES (1,'Minh Ngọc','Quốc Đạt','Và thế là chúng mình chung một nhà 🤵👰‍♀️','Đám cưới này do tình yêu tài trợ ❤️','2026-04-11 00:00:00.000','Sân cầu lông- bóng chuyền, Xóm Lan Trì, Cổ Loa, Đông Anh, Hà Nội','/uploads/1774146508204-z7645250274923_fe8410886929825cdfebee11a7ec0298-orig.jpg','/uploads/1774146544924-z7645251913840_edd03070198f1e2761af5207c9b48485-orig.jpg','/uploads/1774153453832-z7645569544521_d9be29487e5a1cb1b914ac4fb91ee9ed-orig.jpg','[\"/uploads/1774147938365-z7645316116724_1346af77e06dfc2b6886c9ae36131736-orig.jpg\", \"/uploads/1774147947424-z7645316118156_3c0d1729bfb61405721ab654cddd9e3b-orig.jpg\", \"/uploads/1774147954976-z7645316113558_ede5fbf8219f3fccb452892d37b00540-orig.jpg\", \"/uploads/1774148059038-z7645317316156_64dfa409cd46aac57d85962302a95380-orig.jpg\", \"/uploads/1774148072950-z7645317319588_ae01e94ae761f2c3f6734f0a15b70914-orig.jpg\", \"/uploads/1774148280870-z7645336138064_3ba9a4d878f72d90f7736a63dd491607-orig.jpg\", \"/uploads/1774148313221-z7645318639945_679bbb9f07396697847068c71e0dbd37-orig.jpg\", \"/uploads/1774148335007-z7645318647634_10bfc445da0ae699b1389a1ea6ffe049-orig.jpg\", \"/uploads/1774148470994-z7645318640996_8e07b4cc420c45fa9a5b41515590e10b-orig.jpg\", \"/uploads/1774148389062-z7645314878268_8e3a1d04de11231a207e71ec0aa26210-orig.jpg\", \"/uploads/1774148423009-z7645314880038_69f13495605c02cbdf8c84959394e652-orig.jpg\", \"/uploads/1774148447661-z7645343733658_b4736c52afbc2f012f702d4f74c94cc6-orig.jpg\", \"/uploads/1774148646889-z7645352272030_5c90870ccef960a67de095b2d7b47c53-orig.jpg\", \"/uploads/1774148695588-z7645319966429_e4445ce54a3a9f5d0d35b1bf04aa88d9-orig.jpg\", \"/uploads/1774148713565-z7645350389377_ee1b8bb1115aad82c413b7c7b4e5efdd-orig.jpg\"]','2026-03-21 14:23:17.473','2026-03-22 08:43:17.192');
/*!40000 ALTER TABLE `Wedding` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `WeddingEvent`
--

DROP TABLE IF EXISTS `WeddingEvent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `WeddingEvent` (
  `id` int NOT NULL AUTO_INCREMENT,
  `weddingId` int NOT NULL,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateTime` datetime(3) NOT NULL,
  `lunarDate` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `locationName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `locationUrl` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `WeddingEvent_weddingId_fkey` (`weddingId`),
  CONSTRAINT `WeddingEvent_weddingId_fkey` FOREIGN KEY (`weddingId`) REFERENCES `Wedding` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=274 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `WeddingEvent`
--

LOCK TABLES `WeddingEvent` WRITE;
/*!40000 ALTER TABLE `WeddingEvent` DISABLE KEYS */;
INSERT INTO `WeddingEvent` VALUES (271,1,'GROOM_PARTY','Tiệc Cưới Nhà Trai','2026-04-11 09:30:00.000','Ngày 24 tháng 2 năm Bính Ngọ','Sân cầu lông- bóng chuyền, Xóm Lan Trì, Cổ Loa, Đông Anh, Hà Nội','https://maps.app.goo.gl/PRhwfHm38AnXSwi26?g_st=az'),(272,1,'BRIDE_PARTY','Tiệc Cưới Nhà Gái','2026-04-10 09:30:00.000','Ngày 23 tháng 2 năm Bính Ngọ','Nhà Văn Hóa Làng Ngọ Xá, Xã Vân Đình, Hà Nội','https://maps.app.goo.gl/8nS7ziQLpW5SLeTd6?g_st=az'),(273,1,'CEREMONY','Lễ Thành Hôn','2026-04-11 08:00:00.000','Ngày 24 tháng 2 năm Bính Ngọ','Sân cầu lông- bóng chuyền, Xóm Lan Trì, Cổ Loa, Đông Anh, Hà Nội','https://maps.app.goo.gl/PRhwfHm38AnXSwi26?g_st=az');
/*!40000 ALTER TABLE `WeddingEvent` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('9d4c4bc2-7690-4428-949a-fa3870a41845','4a4d3dd32e5522ac2a30f131fa4f25e63c7859e90266b2e447eb4c6d9162951c','2026-03-21 13:45:45.325','20260321000000_init_mysql',NULL,NULL,'2026-03-21 13:45:44.846',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-25  3:34:15
