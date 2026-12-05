<?php
require_once "connection.php";

$itemId = isset($_POST['item_id']) ? (int)$_POST['item_id'] : 0;

if ($itemId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID barang tidak valid",
    ]);
    exit();
}

// Soft delete agar riwayat order_details yang sudah ada tetap aman
$statement = $dbConnection->prepare("UPDATE items SET is_active = 0 WHERE id = ?");
$statement->bind_param("i", $itemId);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Barang berhasil dihapus dari katalog",
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menghapus barang",
    ]);
}

$statement->close();
$dbConnection->close();
?>
