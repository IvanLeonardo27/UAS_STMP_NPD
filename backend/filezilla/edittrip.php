<?php
require_once "connection.php";

$tripId = isset($_POST['trip_id']) ? (int)$_POST['trip_id'] : 0;
$tripName = isset($_POST['nama_trip']) ? trim($_POST['nama_trip']) : '';
$destination = isset($_POST['lokasi_tujuan']) ? trim($_POST['lokasi_tujuan']) : '';
$departureDate = isset($_POST['tgl_berangkat']) ? trim($_POST['tgl_berangkat']) : '';
$returnDate = isset($_POST['tgl_kembali']) ? trim($_POST['tgl_kembali']) : '';
$tripStatus = isset($_POST['status']) ? trim($_POST['status']) : '';

if ($tripId <= 0 || $tripName === '' || $destination === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Data trip yang diubah belum lengkap",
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

// ENUM status pada tabel trips kampus: ('Aktif', 'Live', 'Selesai')
$validStatuses = ['Aktif', 'Live', 'Selesai'];

if (in_array($tripStatus, $validStatuses, true)) {
    $sqlQuery = "UPDATE trips
                 SET nama_trip = ?, lokasi_tujuan = ?, tgl_berangkat = ?, tgl_kembali = ?, status = ?
                 WHERE id = ?";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("sssssi", $tripName, $destination, $departureDate, $returnDate, $tripStatus, $tripId);
} else {
    $sqlQuery = "UPDATE trips
                 SET nama_trip = ?, lokasi_tujuan = ?, tgl_berangkat = ?, tgl_kembali = ?
                 WHERE id = ?";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("ssssi", $tripName, $destination, $departureDate, $returnDate, $tripId);
}

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Perubahan trip berhasil disimpan",
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui data trip",
    ]);
}

$statement->close();
$dbConnection->close();
?>
