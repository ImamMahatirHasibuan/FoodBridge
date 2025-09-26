-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 08 Jun 2025 pada 03.51
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `foodbridge`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `food_donations`
--

CREATE TABLE `food_donations` (
  `id` int(11) NOT NULL,
  `donor_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `food_type` enum('prepared-meals','fresh-produce','baked-goods','packaged-food','dairy-products','beverages','other') NOT NULL,
  `quantity` int(11) NOT NULL,
  `quantity_unit` varchar(50) DEFAULT 'servings',
  `description` text DEFAULT NULL,
  `pickup_address` text DEFAULT NULL,
  `pickup_start_time` datetime NOT NULL,
  `pickup_end_time` datetime NOT NULL,
  `expiry_time` datetime DEFAULT NULL,
  `status` enum('available','claimed','completed','expired','cancelled','pickup_assigned','picked_up','delivered') DEFAULT 'available',
  `claimed_by` int(11) DEFAULT NULL,
  `claimed_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `volunteer_id` int(11) DEFAULT NULL,
  `volunteer_assigned_at` timestamp NULL DEFAULT NULL,
  `picked_up_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `food_donations`
--

INSERT INTO `food_donations` (`id`, `donor_id`, `title`, `food_type`, `quantity`, `quantity_unit`, `description`, `pickup_address`, `pickup_start_time`, `pickup_end_time`, `expiry_time`, `status`, `claimed_by`, `claimed_at`, `completed_at`, `created_at`, `updated_at`, `volunteer_id`, `volunteer_assigned_at`, `picked_up_at`, `delivered_at`) VALUES
(1, 3, 'Prepared Meals', 'prepared-meals', 20, 'servings', 'Contain nuts', 'Binus Bekasi', '2025-05-27 13:29:00', '2025-05-27 08:29:00', NULL, 'completed', 2, '2025-05-27 03:54:47', '2025-05-27 06:45:00', '2025-05-26 06:29:22', '2025-05-27 06:45:00', 4, '2025-05-27 03:55:02', '2025-05-27 06:43:49', '2025-05-27 06:44:43'),
(2, 3, 'Prepared Meals', 'prepared-meals', 25, 'servings', 'Ayam Goreng', 'Binus Bekasi', '2025-05-27 13:40:00', '2025-05-27 08:40:00', NULL, 'completed', 2, '2025-05-27 06:36:01', '2025-05-27 06:44:58', '2025-05-27 06:35:29', '2025-05-27 06:44:58', 4, '2025-05-27 06:36:29', '2025-05-27 06:43:48', '2025-05-27 06:44:41'),
(3, 3, 'Ayam goreng bang rocky', 'prepared-meals', 25, 'servings', 'enak', 'Binus Bekasi', '2025-05-27 15:33:00', '2025-05-27 17:33:00', '2025-05-29 14:33:00', 'completed', 2, '2025-05-27 07:35:59', '2025-05-27 07:40:07', '2025-05-27 07:33:19', '2025-05-27 07:40:07', 4, '2025-05-27 07:37:03', '2025-05-27 07:38:45', '2025-05-27 07:38:48'),
(4, 3, 'Ayam Goreng Lagi', 'prepared-meals', 25, 'servings', 'ayam lagi', 'Binus Bekasi', '2025-05-27 15:40:00', '2025-05-27 17:40:00', '2025-05-29 15:40:00', 'completed', 2, '2025-05-27 07:39:59', '2025-05-27 07:43:31', '2025-05-27 07:36:35', '2025-05-27 07:43:31', 4, '2025-05-27 07:43:11', '2025-05-27 07:43:16', '2025-05-27 07:43:18'),
(5, 3, 'Ayam lagi', 'prepared-meals', 20, 'servings', 'enak', 'Binus Bekasi', '2025-05-27 14:50:00', '2025-05-27 16:50:00', '2025-05-28 14:50:00', 'completed', 2, '2025-05-27 07:51:23', '2025-05-27 07:51:57', '2025-05-27 07:48:47', '2025-05-27 07:51:57', 4, '2025-05-27 07:51:38', '2025-05-27 07:51:40', '2025-05-27 07:51:41'),
(6, 3, 'Ayam', 'prepared-meals', 20, 'servings', 'Enak banget', 'Binus Bekasi', '2025-05-28 17:00:00', '2025-05-28 19:00:00', '2025-05-30 17:00:00', 'completed', 2, '2025-05-28 09:01:56', '2025-05-28 09:18:56', '2025-05-28 09:01:22', '2025-05-28 09:18:56', 4, '2025-05-28 09:16:59', '2025-05-28 09:18:27', '2025-05-28 09:18:29'),
(8, 3, 'Bukan ayam goreng', 'prepared-meals', 20, 'servings', '', 'Binus Bekasi', '2025-05-28 18:23:00', '2025-05-28 20:23:00', '2025-05-31 16:22:00', 'completed', 2, '2025-05-28 09:22:29', '2025-05-28 09:50:39', '2025-05-28 09:22:05', '2025-05-28 09:50:39', 4, '2025-05-28 09:43:19', '2025-05-28 09:43:23', '2025-05-28 09:47:35'),
(9, 3, 'satu', '', 1, 'servings', '', 'Binus Bekasi', '2025-05-29 16:51:00', '2025-05-29 18:51:00', '2025-05-30 16:51:00', 'expired', NULL, NULL, NULL, '2025-05-28 09:51:07', '2025-06-02 05:19:38', NULL, NULL, NULL, NULL),
(10, 3, 'satu lagi', 'baked-goods', 200, 'servings', '', 'Binus Bekasi', '2025-05-28 20:55:00', '2025-05-28 22:55:00', '2025-05-31 21:55:00', 'expired', NULL, NULL, NULL, '2025-05-28 09:51:22', '2025-06-02 05:19:38', NULL, NULL, NULL, NULL),
(11, 3, 'Ayam Goreng', 'prepared-meals', 25, 'servings', '', 'Binus Bekasi', '2025-06-02 13:20:00', '2025-06-02 15:20:00', '2025-06-04 12:20:00', 'completed', 2, '2025-06-02 05:21:17', '2025-06-02 05:22:08', '2025-06-02 05:20:35', '2025-06-02 05:22:08', 4, '2025-06-02 05:21:42', '2025-06-02 05:21:49', '2025-06-02 05:21:52');

-- --------------------------------------------------------

--
-- Struktur dari tabel `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `type` enum('new_donation','donation_claimed','pickup_reminder','system_update') NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `related_donation_id` int(11) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `message`, `related_donation_id`, `is_read`, `created_at`) VALUES
(1, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 20 servings', 1, 0, '2025-05-26 06:29:22'),
(2, 3, 'donation_claimed', 'Donation Claimed', 'Your donation has been claimed by Triman', 1, 0, '2025-05-27 03:54:48'),
(3, 3, '', 'Volunteer Assigned', 'Volunteer ImamAja will pick up your donation', 1, 0, '2025-05-27 03:55:02'),
(4, 2, '', 'Volunteer Assigned', 'Volunteer ImamAja will deliver your food', 1, 0, '2025-05-27 03:55:02'),
(5, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 25 servings', 2, 0, '2025-05-27 06:35:29'),
(6, 3, 'donation_claimed', 'Donation Claimed', 'Your donation has been claimed by Triman', 2, 0, '2025-05-27 06:36:01'),
(7, 3, '', 'Volunteer Assigned', 'Volunteer ImamAja will pick up your donation', 2, 0, '2025-05-27 06:36:29'),
(8, 2, '', 'Volunteer Assigned', 'Volunteer ImamAja will deliver your food', 2, 0, '2025-05-27 06:36:29'),
(9, 3, '', 'Food Picked Up', 'Your donation has been picked up and is being delivered', 2, 0, '2025-05-27 06:43:48'),
(10, 2, '', 'Food On The Way', 'Your food has been picked up and is being delivered to you', 2, 0, '2025-05-27 06:43:48'),
(11, 3, '', 'Food Picked Up', 'Your donation has been picked up and is being delivered', 1, 0, '2025-05-27 06:43:49'),
(12, 2, '', 'Food On The Way', 'Your food has been picked up and is being delivered to you', 1, 0, '2025-05-27 06:43:49'),
(13, 2, '', 'Food Delivered', 'Your food has been delivered! Please confirm receipt.', 2, 0, '2025-05-27 06:44:41'),
(14, 3, '', 'Donation Delivered', 'Your donation has been delivered to the recipient', 2, 0, '2025-05-27 06:44:41'),
(15, 2, '', 'Food Delivered', 'Your food has been delivered! Please confirm receipt.', 1, 0, '2025-05-27 06:44:43'),
(16, 3, '', 'Donation Delivered', 'Your donation has been delivered to the recipient', 1, 0, '2025-05-27 06:44:43'),
(17, 3, '', 'Donation Complete', 'Your donation has been successfully completed!', 2, 0, '2025-05-27 06:44:58'),
(18, 4, '', 'Delivery Confirmed', 'The recipient has confirmed receipt of the delivery', 2, 0, '2025-05-27 06:44:58'),
(19, 3, '', 'Donation Complete', 'Your donation has been successfully completed!', 1, 0, '2025-05-27 06:45:00'),
(20, 4, '', 'Delivery Confirmed', 'The recipient has confirmed receipt of the delivery', 1, 0, '2025-05-27 06:45:00'),
(21, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 25 servings', 3, 0, '2025-05-27 07:33:19'),
(22, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 25 servings', 4, 0, '2025-05-27 07:36:35'),
(23, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 20 servings', 5, 0, '2025-05-27 07:48:47'),
(24, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 20 servings', 6, 0, '2025-05-28 09:01:22'),
(25, 2, 'new_donation', 'New Food Donation Available', 'New  donation available - 30 servings', NULL, 0, '2025-05-28 09:07:11'),
(26, 2, 'new_donation', 'New Food Donation Available', 'New prepared-meals donation available - 20 servings', 8, 0, '2025-05-28 09:22:05'),
(27, 2, 'new_donation', 'New Food Donation Available', 'New  donation available - 1 servings', 9, 0, '2025-05-28 09:51:07'),
(28, 2, 'new_donation', 'New Food Donation Available', 'New baked-goods donation available - 200 servings', 10, 0, '2025-05-28 09:51:22');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `role` enum('food_donor','food_recipient','volunteer','admin') NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `name`, `role`, `phone`, `address`, `is_verified`, `is_active`, `created_at`, `updated_at`) VALUES
(2, 'imam@gmail.com', '$2y$10$UsBPPxwuXpqa3WJm8/xAJ.c18MCgSYfG6WTOKLo3ddAuVS2GUEzAC', 'Triman', 'food_recipient', '089513730840', 'Deket Binus Bekasi', 0, 1, '2025-05-26 06:27:17', '2025-05-26 06:27:17'),
(3, 'rocky@gmail.com', '$2y$10$3c43wl20qE.x29aIHYG/Guq63cE2fcu./A5H.EwQCsCKVNzWKP5Nu', 'Rocky Rooster', 'food_donor', '081211111234', 'Binus Bekasi', 0, 1, '2025-05-26 06:28:55', '2025-05-26 06:28:55'),
(4, 'imamaja@gmail.com', '$2y$10$kV5DOBIEVY/PlmOoC9e9FeLQNmTQ8s9K2DDqAtpkgndSTC9gf5y0m', 'ImamAja', 'volunteer', '081211111234', 'Deket Binus Bekasi Juga', 0, 1, '2025-05-26 06:45:25', '2025-05-26 06:45:25'),
(5, 'bento@gmail.com', '$2y$10$bhwVtMQUfrZkZ7QkvchtNO7QeKrJNdSbrZYASF0wXLqIV5Wf0LrCG', 'Mama Bento', 'food_donor', '081218812112', 'Kantin Binus Bekasi', 0, 1, '2025-05-27 06:33:33', '2025-05-27 06:33:33');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `food_donations`
--
ALTER TABLE `food_donations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_donations_status` (`status`),
  ADD KEY `idx_donations_donor` (`donor_id`),
  ADD KEY `idx_donations_pickup_time` (`pickup_start_time`),
  ADD KEY `claimed_by` (`claimed_by`),
  ADD KEY `volunteer_id` (`volunteer_id`);

--
-- Indeks untuk tabel `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `related_donation_id` (`related_donation_id`),
  ADD KEY `idx_notifications_user_unread` (`user_id`,`is_read`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_active` (`is_active`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `food_donations`
--
ALTER TABLE `food_donations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `food_donations`
--
ALTER TABLE `food_donations`
  ADD CONSTRAINT `food_donations_ibfk_1` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `food_donations_ibfk_2` FOREIGN KEY (`claimed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `food_donations_ibfk_3` FOREIGN KEY (`claimed_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `food_donations_ibfk_4` FOREIGN KEY (`volunteer_id`) REFERENCES `users` (`id`);

--
-- Ketidakleluasaan untuk tabel `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`related_donation_id`) REFERENCES `food_donations` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
