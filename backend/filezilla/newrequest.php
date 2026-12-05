<?php
require_once "connection.php";

$userId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$tripId = isset($_POST['trip_id']) ? (int)$_POST['trip_id'] : 0;
$itemName = isset($_POST['nama_barang']) ? trim($_POST['nama_barang']) : '';
$estimatedPrice = isset($_POST['perkiraan_harga']) ? (float)$_POST['perkiraan_harga'] : 0;
$notes = isset($_POST['catatan']) ? trim($_POST['catatan']) : '';
$referencePhotoUrl = isset($_POST['foto_referensi']) ? trim($_POST['foto_referensi']) : '';

if ($userId <= 0 || $tripId <= 0 || $itemName === '' || $estimatedPrice <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Data request titipan belum lengkap",
    ]);
    exit();
}

if (strpos($referencePhotoUrl, 'data:image/') === 0 || strlen($referencePhotoUrl) > 255) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "URL foto referensi terlalu panjang (maksimal 255 karakter). Pastikan upload gambar ke server berhasil.",
    ]);
    exit();
}

$sqlQuery = "INSERT INTO requests (user_id, trip_id, nama_barang, perkiraan_harga, catatan, foto_referensi)
             VALUES (?, ?, ?, ?, ?, ?)";
$statement = $dbConnection->prepare($sqlQuery);
$statement->bind_param("iisdss", $userId, $tripId, $itemName, $estimatedPrice, $notes, $referencePhotoUrl);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Request titipan berhasil diajukan",
        "request_id" => (int)$statement->insert_id,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mengajukan request",
    ]);
}

$statement->close();
$dbConnection->close();
?>
