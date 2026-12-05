-- =============================================================================
-- Migrasi tabel `orders` untuk menyimpan ulasan (ratings & komentar)
-- Jalankan script ini di phpMyAdmin pada database `react_160423189`
-- =============================================================================

ALTER TABLE `orders`
  ADD COLUMN `ratings` TINYINT(1) NULL DEFAULT NULL AFTER `is_saldo_released`,
  ADD COLUMN `komentar` TEXT NULL DEFAULT NULL AFTER `ratings`;
