<?php
require_once "connection.php";

$orderId = isset($_POST['order_id']) ? (int)$_POST['order_id'] : 0;

if ($orderId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pesanan tidak valid",
    ]);
    exit();
}

$findStatement = $dbConnection->prepare("SELECT * FROM orders WHERE id = ?");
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

if ((int)$orderRow['is_saldo_released'] === 1 || $orderRow['status'] === 'Selesai') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Transaksi sudah selesai sebelumnya",
    ]);
    $dbConnection->close();
    exit();
}

$releaseAmount = (float)$orderRow['total_harga'];
$jastiperId = (int)$orderRow['jastiper_id'];

$dbConnection->begin_transaction();

try {
    // 1. Update status pesanan menjadi Selesai
    $updateOrderStatement = $dbConnection->prepare(
        "UPDATE orders SET status = 'Selesai', is_saldo_released = 1 WHERE id = ?"
    );
    $updateOrderStatement->bind_param("i", $orderId);
    $updateOrderStatement->execute();
    $updateOrderStatement->close();

    // 2. Cairkan saldo ke akun Jastiper
    $creditStatement = $dbConnection->prepare("UPDATE users SET saldo = saldo + ? WHERE id = ?");
    $creditStatement->bind_param("di", $releaseAmount, $jastiperId);
    $creditStatement->execute();
    $creditStatement->close();

    $dbConnection->commit();
    echo json_encode([
        "result" => "success",
        "message" => "Pesanan selesai dan saldo berhasil diteruskan ke Jastiper",
    ]);
} catch (Exception $exception) {
    $dbConnection->rollback();
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal konfirmasi pesanan: " . $exception->getMessage(),
    ]);
}

$dbConnection->close();
?>
