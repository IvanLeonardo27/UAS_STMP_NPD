<?php
require_once "connection.php";

$userId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$tripName = isset($_POST['nama_trip']) ? trim($_POST['nama_trip']) : '';
$destination = isset($_POST['lokasi_tujuan']) ? trim($_POST['lokasi_tujuan']) : '';
$departureDate = isset($_POST['tgl_berangkat']) ? trim($_POST['tgl_berangkat']) : '';
$returnDate = isset($_POST['tgl_kembali']) ? trim($_POST['tgl_kembali']) : '';

if ($userId <= 0 || $tripName === '' || $destination === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Nama trip, lokasi tujuan, dan pengguna wajib diisi",
    ]);
    exit();
}

$isDepartureValid = (bool)preg_match('/^\d{4}-\d{2}-\d{2}$/', $departureDate);
$isReturnValid = (bool)preg_match('/^\d{4}-\d{2}-\d{2}$/', $returnDate);
if (!$isDepartureValid || !$isReturnValid) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Format tanggal harus YYYY-MM-DD",
    ]);
    exit();
}

$defaultStatus = 'Aktif';
$sqlQuery = "INSERT INTO trips (user_id, nama_trip, lokasi_tujuan, tgl_berangkat, tgl_kembali, status)
             VALUES (?, ?, ?, ?, ?, ?)";
$statement = $dbConnection->prepare($sqlQuery);
$statement->bind_param("isssss", $userId, $tripName, $destination, $departureDate, $returnDate, $defaultStatus);

if ($statement->execute()) {
    $newTripId = (int)$statement->insert_id;
    echo json_encode([
        "result" => "success",
        "message" => "Open trip berhasil dibuat",
        "trip_id" => $newTripId,
        "data" => [
            "id" => $newTripId,
            "user_id" => $userId,
            "nama_trip" => $tripName,
            "lokasi_tujuan" => $destination,
            "tgl_berangkat" => $departureDate,
            "tgl_kembali" => $returnDate,
            "status" => $defaultStatus,
            "items" => [],
        ],
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal membuat trip",
    ]);
}

$statement->close();
$dbConnection->close();
?>
