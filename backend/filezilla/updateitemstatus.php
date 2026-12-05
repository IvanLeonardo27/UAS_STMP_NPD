<?php
require_once "connection.php";

$itemName = isset($_POST['nama_barang']) ? trim($_POST['nama_barang']) : '';
$nextStatus = isset($_POST['next_status']) ? trim($_POST['next_status']) : '';
$jastiperId = isset($_POST['jastiper_id']) ? (int)$_POST['jastiper_id'] : 0;

$allowedNextStatuses = ['Dibeli', 'Dikirim', 'Tiba'];

if ($itemName === '' || !in_array($nextStatus, $allowedNextStatuses, true)) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Nama barang atau status tujuan tidak valid",
    ]);
    exit();
}

if ($jastiperId > 0) {
    $sqlQuery = "UPDATE orders o
                 JOIN order_details od ON o.id = od.order_id
                 SET o.status = ?
                 WHERE o.jastiper_id = ?
                   AND o.status <> 'Selesai'
                   AND LOWER(od.nama_barang) = LOWER(?)";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("sis", $nextStatus, $jastiperId, $itemName);
} else {
    $sqlQuery = "UPDATE orders o
                 JOIN order_details od ON o.id = od.order_id
                 SET o.status = ?
                 WHERE o.status <> 'Selesai'
                   AND LOWER(od.nama_barang) = LOWER(?)";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("ss", $nextStatus, $itemName);
}

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Status pesanan barang berhasil diperbarui",
        "updated_rows" => $statement->affected_rows,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui status pesanan",
    ]);
}

$statement->close();
$dbConnection->close();
?>
