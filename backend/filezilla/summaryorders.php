<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$jastiperId = isset($_GET['jastiper_id']) ? (int)$_GET['jastiper_id'] : 0;

$summaryWhere = "WHERE o.status <> 'Selesai'";
$summaryParams = [];
$summaryTypes = "";

if ($tripId > 0) {
    $summaryWhere .= " AND i.trip_id = ?";
    $summaryParams[] = $tripId;
    $summaryTypes .= "i";
} elseif ($jastiperId > 0) {
    $summaryWhere .= " AND o.jastiper_id = ?";
    $summaryParams[] = $jastiperId;
    $summaryTypes .= "i";
}

// 1. Ringkasan jumlah per item yang dibeli
$summaryQuery = "SELECT od.nama_barang,
                        SUM(od.qty) AS total_qty,
                        GROUP_CONCAT(DISTINCT u.nama SEPARATOR ', ') AS pemesan,
                        MAX(t.nama_trip) AS nama_trip,
                        CASE
                            WHEN SUM(CASE WHEN o.status = 'Dipesan' THEN 1 ELSE 0 END) > 0 THEN 'Perlu Dibeli'
                            ELSE MAX(o.status)
                        END AS status
                 FROM order_details od
                 JOIN orders o ON od.order_id = o.id
                 JOIN users u ON o.penitip_id = u.id
                 JOIN items i ON od.item_id = i.id
                 JOIN trips t ON i.trip_id = t.id
                 $summaryWhere
                 GROUP BY od.nama_barang
                 ORDER BY total_qty DESC";

$summaryStatement = $dbConnection->prepare($summaryQuery);
if (!empty($summaryParams)) {
    $summaryStatement->bind_param($summaryTypes, ...$summaryParams);
}
$summaryStatement->execute();
$summaryResult = $summaryStatement->get_result();

$summaryList = [];
$totalItems = 0;

while ($summaryRow = $summaryResult->fetch_assoc()) {
    $summaryRow['total_qty'] = (int)$summaryRow['total_qty'];
    $totalItems += $summaryRow['total_qty'];
    $summaryList[] = $summaryRow;
}
$summaryStatement->close();

// 2. Daftar per order lengkap dengan detail barang, jumlah item, dan pembeli
$ordersWhere = "WHERE 1=1";
$ordersParams = [];
$ordersTypes = "";

if ($tripId > 0) {
    $ordersWhere .= " AND EXISTS (
        SELECT 1
        FROM order_details od_filter
        JOIN items i_filter ON od_filter.item_id = i_filter.id
        WHERE od_filter.order_id = o.id AND i_filter.trip_id = ?
    )";
    $ordersParams[] = $tripId;
    $ordersTypes .= "i";
} elseif ($jastiperId > 0) {
    $ordersWhere .= " AND o.jastiper_id = ?";
    $ordersParams[] = $jastiperId;
    $ordersTypes .= "i";
}

$ordersQuery = "SELECT o.*,
                       up.nama AS penitip_nama,
                       uj.nama AS jastiper_nama,
                       (SELECT t.nama_trip
                        FROM order_details od_t
                        JOIN items i_t ON od_t.item_id = i_t.id
                        JOIN trips t ON i_t.trip_id = t.id
                        WHERE od_t.order_id = o.id
                        LIMIT 1) AS nama_trip
                FROM orders o
                JOIN users up ON o.penitip_id = up.id
                JOIN users uj ON o.jastiper_id = uj.id
                $ordersWhere
                ORDER BY o.id DESC";

$ordersStatement = $dbConnection->prepare($ordersQuery);
if (!empty($ordersParams)) {
    $ordersStatement->bind_param($ordersTypes, ...$ordersParams);
}
$ordersStatement->execute();
$ordersResult = $ordersStatement->get_result();

$detailStatement = $dbConnection->prepare("SELECT * FROM order_details WHERE order_id = ?");
$ordersList = [];

while ($orderRow = $ordersResult->fetch_assoc()) {
    $currentOrderId = (int)$orderRow['id'];
    $orderRow['id'] = $currentOrderId;
    $orderRow['penitip_id'] = (int)$orderRow['penitip_id'];
    $orderRow['jastiper_id'] = (int)$orderRow['jastiper_id'];
    $orderRow['total_harga'] = (float)$orderRow['total_harga'];
    $orderRow['is_saldo_released'] = (int)$orderRow['is_saldo_released'];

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
    $ordersList[] = $orderRow;
}

$detailStatement->close();
$ordersStatement->close();

echo json_encode([
    "result" => "success",
    "data" => [
        "total_barang" => $totalItems,
        "summary_list" => $summaryList,
        "orders_list" => $ordersList,
        "available_trips" => [],
    ],
]);

$dbConnection->close();
?>
