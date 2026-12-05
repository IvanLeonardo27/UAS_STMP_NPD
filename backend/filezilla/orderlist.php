<?php
require_once "connection.php";

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
$role = isset($_GET['role']) ? trim($_GET['role']) : 'Penitip';

if ($userId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pengguna tidak valid",
    ]);
    exit();
}

// Ambil nama trip dari relasi order_details -> items -> trips (tanpa perlu kolom trip_id di tabel orders)
if ($role === 'Jastiper') {
    $sqlQuery = "SELECT o.*,
                        up.nama AS penitip_nama,
                        uj.nama AS jastiper_nama,
                        (SELECT t.nama_trip
                         FROM order_details od
                         JOIN items i ON od.item_id = i.id
                         JOIN trips t ON i.trip_id = t.id
                         WHERE od.order_id = o.id
                         LIMIT 1) AS nama_trip
                 FROM orders o
                 JOIN users up ON o.penitip_id = up.id
                 JOIN users uj ON o.jastiper_id = uj.id
                 WHERE o.jastiper_id = ?
                 ORDER BY o.id DESC";
} else {
    $sqlQuery = "SELECT o.*,
                        up.nama AS penitip_nama,
                        uj.nama AS jastiper_nama,
                        (SELECT t.nama_trip
                         FROM order_details od
                         JOIN items i ON od.item_id = i.id
                         JOIN trips t ON i.trip_id = t.id
                         WHERE od.order_id = o.id
                         LIMIT 1) AS nama_trip
                 FROM orders o
                 JOIN users up ON o.penitip_id = up.id
                 JOIN users uj ON o.jastiper_id = uj.id
                 WHERE o.penitip_id = ?
                 ORDER BY o.id DESC";
}

$orderStatement = $dbConnection->prepare($sqlQuery);
$orderStatement->bind_param("i", $userId);
$orderStatement->execute();
$orderResult = $orderStatement->get_result();

$detailStatement = $dbConnection->prepare("SELECT * FROM order_details WHERE order_id = ?");
$orderList = [];

while ($orderRow = $orderResult->fetch_assoc()) {
    $currentOrderId = (int)$orderRow['id'];
    $orderRow['id'] = $currentOrderId;
    $orderRow['penitip_id'] = (int)$orderRow['penitip_id'];
    $orderRow['jastiper_id'] = (int)$orderRow['jastiper_id'];
    $orderRow['total_harga'] = (float)$orderRow['total_harga'];
    $orderRow['is_saldo_released'] = (int)$orderRow['is_saldo_released'];
    $orderRow['rating'] = isset($orderRow['ratings']) ? (int)$orderRow['ratings'] : null;
    $orderRow['review_comment'] = isset($orderRow['komentar']) ? $orderRow['komentar'] : null;

    $detailStatement->bind_param("i", $currentOrderId);
    $detailStatement->execute();
    $detailResult = $detailStatement->get_result();

    $details = [];
    while ($detailRow = $detailResult->fetch_assoc()) {
        $detailRow['id'] = (int)$detailRow['id'];
        $detailRow['order_id'] = (int)$detailRow['order_id'];
        $detailRow['item_id'] = (int)$detailRow['item_id'];
        $detailRow['harga'] = (float)$detailRow['harga'];
        $detailRow['qty'] = (int)$detailRow['qty'];
        $detailRow['subtotal'] = (float)$detailRow['subtotal'];
        $details[] = $detailRow;
    }

    $orderRow['details'] = $details;
    $orderList[] = $orderRow;
}

echo json_encode([
    "result" => "success",
    "data" => $orderList,
]);

$detailStatement->close();
$orderStatement->close();
$dbConnection->close();
?>
