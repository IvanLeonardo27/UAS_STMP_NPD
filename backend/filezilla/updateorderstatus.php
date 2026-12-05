<?php
require_once "connection.php";

$orderId = isset($_POST['order_id']) ? (int)$_POST['order_id'] : 0;
$nextStatus = isset($_POST['status']) ? trim($_POST['status']) : '';

$allowedStatuses = ['Dibeli', 'Dikirim', 'Tiba'];

if ($orderId <= 0 || !in_array($nextStatus, $allowedStatuses, true)) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pesanan atau status tujuan tidak valid",
    ]);
    exit();
}

$findStatement = $dbConnection->prepare("SELECT id, status FROM orders WHERE id = ?");
$findStatement->bind_param("i", $orderId);
$findStatement->execute();
$orderRow = $findStatement->get_result()->fetch_assoc();
$findStatement->close();

if (!$orderRow) {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Pesanan tidak ditemukan",
    ]);
    $dbConnection->close();
    exit();
}

$currentStatus = $orderRow['status'];
if ($currentStatus === 'Selesai') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Pesanan yang sudah selesai tidak dapat diubah",
    ]);
    $dbConnection->close();
    exit();
}

$isValidTransition =
    ($nextStatus === 'Dibeli' && $currentStatus === 'Dipesan') ||
    ($nextStatus === 'Dikirim' && in_array($currentStatus, ['Dipesan', 'Dibeli'], true)) ||
    ($nextStatus === 'Tiba' && $currentStatus === 'Dikirim');

if (!$isValidTransition) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Status pesanan tidak dapat diubah dari $currentStatus ke $nextStatus",
    ]);
    $dbConnection->close();
    exit();
}

$updateStatement = $dbConnection->prepare("UPDATE orders SET status = ? WHERE id = ?");
$updateStatement->bind_param("si", $nextStatus, $orderId);

if ($updateStatement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Status pesanan berhasil diperbarui menjadi $nextStatus",
        "status" => $nextStatus,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui status pesanan",
    ]);
}

$updateStatement->close();
$dbConnection->close();
?>
