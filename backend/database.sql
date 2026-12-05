-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 05, 2026 at 04:37 AM
-- Server version: 8.0.46-0ubuntu0.24.04.5
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `react_160423189`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int NOT NULL,
  `nama_kategori` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `nama_kategori`) VALUES
(5, 'Elektronik'),
(4, 'Fashion'),
(3, 'Kosmetik'),
(1, 'Kuliner'),
(2, 'Oleh-oleh');

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

CREATE TABLE `items` (
  `id` int NOT NULL,
  `trip_id` int NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `harga` decimal(12,2) NOT NULL,
  `stok` int NOT NULL DEFAULT '0',
  `deskripsi` text,
  `foto_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `items`
--

INSERT INTO `items` (`id`, `trip_id`, `nama_barang`, `harga`, `stok`, `deskripsi`, `foto_url`, `is_active`) VALUES
(1, 1, 'Tokyo Banana', 85000.00, 12, 'Kue pisang lembut isi custard khas Tokyo.', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80', 1),
(2, 2, 'Hada Labo Lotion', 120000.00, 6, 'Hydrating lotion dengan hyaluronic acid premium.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80', 1),
(3, 1, 'Matcha KitKat', 45000.00, 15, 'Kitkat rasa teh hijau Uji Kyoto.', 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&w=400&q=80', 1);

-- --------------------------------------------------------

--
-- Table structure for table `item_categories`
--

CREATE TABLE `item_categories` (
  `item_id` int NOT NULL,
  `category_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `item_categories`
--

INSERT INTO `item_categories` (`item_id`, `category_id`) VALUES
(1, 1),
(1, 2),
(2, 3),
(3, 1),
(3, 2);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int NOT NULL,
  `order_code` varchar(20) NOT NULL,
  `penitip_id` int NOT NULL,
  `jastiper_id` int NOT NULL,
  `total_harga` decimal(12,2) NOT NULL,
  `status` enum('Dipesan','Dibeli','Dikirim','Tiba','Selesai') NOT NULL DEFAULT 'Dipesan',
  `is_saldo_released` tinyint(1) NOT NULL DEFAULT '0',
  `ratings` tinyint(1) DEFAULT NULL,
  `komentar` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_code`, `penitip_id`, `jastiper_id`, `total_harga`, `status`, `is_saldo_released`, `ratings`, `komentar`, `created_at`) VALUES
(1, 'JTG-0142', 2, 1, 290000.00, 'Tiba', 0, NULL, NULL, '2026-11-26 09:52:01');

-- --------------------------------------------------------

--
-- Table structure for table `order_details`
--

CREATE TABLE `order_details` (
  `id` int NOT NULL,
  `order_id` int NOT NULL,
  `item_id` int NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `harga` decimal(12,2) NOT NULL,
  `qty` int NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `order_details`
--

INSERT INTO `order_details` (`id`, `order_id`, `item_id`, `nama_barang`, `harga`, `qty`, `subtotal`) VALUES
(1, 1, 1, 'Tokyo Banana', 85000.00, 2, 170000.00),
(2, 1, 2, 'Hada Labo Lotion', 120000.00, 1, 120000.00);

-- --------------------------------------------------------

--
-- Table structure for table `requests`
--

CREATE TABLE `requests` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `trip_id` int DEFAULT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `perkiraan_harga` decimal(12,2) NOT NULL,
  `catatan` text,
  `foto_referensi` varchar(255) DEFAULT NULL,
  `status` enum('Menunggu','ACC','Ditolak') NOT NULL DEFAULT 'Menunggu',
  `stok_disetujui` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `requests`
--

INSERT INTO `requests` (`id`, `user_id`, `trip_id`, `nama_barang`, `perkiraan_harga`, `catatan`, `foto_referensi`, `status`, `stok_disetujui`) VALUES
(1, 2, 1, 'Sushi Roll Mini', 90000.00, 'Varian salmon', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80', 'Menunggu', 0),
(2, 3, 1, 'Pocky Matcha', 35000.00, 'Isi 2 pack', 'https://images.unsplash.com/photo-1621236378699-8597fee6a1ce?auto=format&fit=crop&w=400&q=80', 'Menunggu', 0);

-- --------------------------------------------------------

--
-- Table structure for table `trips`
--

CREATE TABLE `trips` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `nama_trip` varchar(150) NOT NULL,
  `lokasi_tujuan` varchar(150) NOT NULL,
  `tgl_berangkat` date NOT NULL,
  `tgl_kembali` date NOT NULL,
  `status` enum('Aktif','Live','Selesai') NOT NULL DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `trips`
--

INSERT INTO `trips` (`id`, `user_id`, `nama_trip`, `lokasi_tujuan`, `tgl_berangkat`, `tgl_kembali`, `status`) VALUES
(1, 1, 'Tokyo Spring Trip', 'Tokyo, Jepang', '2026-04-12', '2026-04-20', 'Live'),
(2, 1, 'Seoul Beauty Run', 'Seoul, Korea Selatan', '2026-05-01', '2026-05-08', 'Aktif');

-- --------------------------------------------------------

--
-- Table structure for table `trip_checkins`
--

CREATE TABLE `trip_checkins` (
  `id` int NOT NULL,
  `trip_id` int NOT NULL,
  `jastiper_id` int NOT NULL,
  `nama_lokasi` varchar(150) NOT NULL,
  `latitude` decimal(10,8) NOT NULL,
  `longitude` decimal(11,8) NOT NULL,
  `foto_selfie_url` varchar(255) DEFAULT NULL,
  `waktu_checkin` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `trip_checkins`
--

INSERT INTO `trip_checkins` (`id`, `trip_id`, `jastiper_id`, `nama_lokasi`, `latitude`, `longitude`, `foto_selfie_url`, `waktu_checkin`) VALUES
(1, 1, 1, 'Tokyo Banana Store Haneda', 35.54940000, 139.77980000, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', '11:05'),
(2, 1, 1, 'Don Quijote Shibuya', 35.65950000, 139.70050000, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', '14:20');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('Penitip','Jastiper') NOT NULL DEFAULT 'Penitip',
  `saldo` decimal(12,2) NOT NULL DEFAULT '350000.00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nama`, `email`, `password`, `role`, `saldo`) VALUES
(1, 'Kevin Jastiper', 'kevin@jastipgo.com', '123456', 'Jastiper', 1250000.00),
(2, 'Rani Wijaya', 'rani@email.com', '123456', 'Penitip', 350000.00),
(3, 'Dimas Pratama', 'dimas@email.com', '123456', 'Penitip', 500000.00);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama_kategori` (`nama_kategori`);

--
--
-- Indexes for table `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `item_categories`
--
ALTER TABLE `item_categories`
  ADD PRIMARY KEY (`item_id`,`category_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_code` (`order_code`);

--
-- Indexes for table `order_details`
--
ALTER TABLE `order_details`
  ADD PRIMARY KEY (`id`);

--
--
-- Indexes for table `requests`
--
ALTER TABLE `requests`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trips`
--
ALTER TABLE `trips`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trip_checkins`
--
ALTER TABLE `trip_checkins`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `items`
--
ALTER TABLE `items`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `order_details`
--
ALTER TABLE `order_details`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `requests`
--
ALTER TABLE `requests`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `trips`
--
ALTER TABLE `trips`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `trip_checkins`
--
ALTER TABLE `trip_checkins`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
