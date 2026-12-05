-- =============================================================================
-- Script pembersihan data dummy JasTipGo pada database kampus (react_160423189)
-- =============================================================================
-- Tujuan:
--   1. Menghapus seluruh data dummy transaksi/operasional:
--      trip_checkins, order_details, orders, requests, item_categories, items, trips.
--   2. Menghapus seluruh user selain Kevin (kevin@jastipgo.com) dan Rani (rani@email.com).
--   3. Tetap mempertahankan master data `categories` serta tabel non-JasTipGo.
-- =============================================================================

START TRANSACTION;

DELETE FROM `trip_checkins`;
DELETE FROM `order_details`;
DELETE FROM `orders`;
DELETE FROM `requests`;
DELETE FROM `item_categories`;
DELETE FROM `items`;
DELETE FROM `trips`;

DELETE FROM `users`
WHERE `email` NOT IN ('kevin@jastipgo.com', 'rani@email.com');

ALTER TABLE `trip_checkins` AUTO_INCREMENT = 1;
ALTER TABLE `order_details` AUTO_INCREMENT = 1;
ALTER TABLE `orders` AUTO_INCREMENT = 1;
ALTER TABLE `requests` AUTO_INCREMENT = 1;
ALTER TABLE `item_categories` AUTO_INCREMENT = 1;
ALTER TABLE `items` AUTO_INCREMENT = 1;
ALTER TABLE `trips` AUTO_INCREMENT = 1;
ALTER TABLE `users` AUTO_INCREMENT = 3;

COMMIT;
