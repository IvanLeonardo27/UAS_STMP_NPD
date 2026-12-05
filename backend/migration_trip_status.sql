-- Migrasi aman untuk memastikan kolom `status` pada tabel `trips`
-- mendukung alur satu arah: 'Aktif' -> 'Live' -> 'Selesai'.
-- Aman dijalankan pada database yang sudah memiliki data lama.

ALTER TABLE `trips`
  MODIFY COLUMN `status` ENUM('Aktif', 'Live', 'Selesai') NOT NULL DEFAULT 'Aktif';

UPDATE `trips`
  SET `status` = 'Aktif'
  WHERE `status` IS NULL OR `status` = '';
