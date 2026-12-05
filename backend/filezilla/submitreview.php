<?php
require_once "connection.php";

$orderId = isset($_POST['order_id']) ? (int)$_POST['order_id'] : 0;
$rating = isset($_POST['ratings']) ? (int)$_POST['ratings'] : 0;
$comment = isset($_POST['komentar']) ? trim($_POST['komentar']) : '';

if ($orderId <= 0 || $rating < 1 || $rating > 5) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pesanan dan rating (1-5) wajib diisi dengan benar",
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

if ($orderRow['status'] !== 'Selesai') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Ulasan hanya dapat diberikan untuk pesanan yang sudah Selesai",
    ]);
    $dbConnection->close();
    exit();
}

$updateStatement = $dbConnection->prepare("UPDATE orders SET ratings = ?, komentar = ? WHERE id = ?");
$updateStatement->bind_param("isi", $rating, $comment, $orderId);

if ($updateStatement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Ulasan berhasil disimpan",
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyimpan ulasan",
    ]);
}

$updateStatement->close();
$dbConnection->close();
?>
