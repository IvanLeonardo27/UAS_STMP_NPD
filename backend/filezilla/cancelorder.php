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

if ($orderRow['status'] !== 'Dipesan') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Hanya pesanan berstatus Dipesan yang dapat dibatalkan",
    ]);
    $dbConnection->close();
    exit();
}

$refundAmount = (float)$orderRow['total_harga'];
$penitipId = (int)$orderRow['penitip_id'];

$dbConnection->begin_transaction();

try {
    // 1. Kembalikan saldo ke akun Penitip
    $refundStatement = $dbConnection->prepare("UPDATE users SET saldo = saldo + ? WHERE id = ?");
    $refundStatement->bind_param("di", $refundAmount, $penitipId);
    $refundStatement->execute();
    $refundStatement->close();

    // 2. Kembalikan stok barang ke katalog items
    $detailStatement = $dbConnection->prepare("SELECT item_id, qty FROM order_details WHERE order_id = ?");
    $detailStatement->bind_param("i", $orderId);
    $detailStatement->execute();
    $detailResult = $detailStatement->get_result();

    $restoreStockStatement = $dbConnection->prepare("UPDATE items SET stok = stok + ? WHERE id = ?");
    while ($detailRow = $detailResult->fetch_assoc()) {
        $itemId = (int)$detailRow['item_id'];
        $quantity = (int)$detailRow['qty'];
        if ($itemId > 0 && $quantity > 0) {
            $restoreStockStatement->bind_param("ii", $quantity, $itemId);
            $restoreStockStatement->execute();
        }
    }
    $restoreStockStatement->close();
    $detailStatement->close();

    // 3. Hapus detail pesanan dan header pesanan (karena ENUM orders kampus tidak memiliki status Dibatalkan)
    $deleteDetailsStatement = $dbConnection->prepare("DELETE FROM order_details WHERE order_id = ?");
    $deleteDetailsStatement->bind_param("i", $orderId);
    $deleteDetailsStatement->execute();
    $deleteDetailsStatement->close();

    $deleteOrderStatement = $dbConnection->prepare("DELETE FROM orders WHERE id = ?");
    $deleteOrderStatement->bind_param("i", $orderId);
    $deleteOrderStatement->execute();
    $deleteOrderStatement->close();

    $dbConnection->commit();
    echo json_encode([
        "result" => "success",
        "message" => "Pesanan berhasil dibatalkan dan saldo telah dikembalikan",
    ]);
} catch (Exception $exception) {
    $dbConnection->rollback();
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal membatalkan pesanan: " . $exception->getMessage(),
    ]);
}

$dbConnection->close();
?>
