<?php
require_once "connection.php";

$tripId = isset($_POST['trip_id']) ? (int)$_POST['trip_id'] : 0;
$nextStatus = isset($_POST['status']) ? trim($_POST['status']) : '';

if ($tripId <= 0 || !in_array($nextStatus, ['Live', 'Selesai'], true)) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID trip atau status tujuan tidak valid",
    ]);
    exit();
}

$findStatement = $dbConnection->prepare("SELECT id, status FROM trips WHERE id = ?");
$findStatement->bind_param("i", $tripId);
$findStatement->execute();
$tripRow = $findStatement->get_result()->fetch_assoc();
$findStatement->close();

if (!$tripRow) {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Trip tidak ditemukan",
    ]);
    $dbConnection->close();
    exit();
}

$currentStatus = $tripRow['status'];
$isValidTransition =
    ($currentStatus === 'Aktif' && $nextStatus === 'Live') ||
    ($currentStatus === 'Live' && $nextStatus === 'Selesai');

if (!$isValidTransition) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Status trip tidak dapat diubah dari $currentStatus ke $nextStatus",
    ]);
    $dbConnection->close();
    exit();
}

$updateStatement = $dbConnection->prepare("UPDATE trips SET status = ? WHERE id = ?");
$updateStatement->bind_param("si", $nextStatus, $tripId);

if ($updateStatement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Status trip berhasil diubah menjadi $nextStatus",
        "status" => $nextStatus,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mengubah status trip",
    ]);
}

$updateStatement->close();
$dbConnection->close();
?>
