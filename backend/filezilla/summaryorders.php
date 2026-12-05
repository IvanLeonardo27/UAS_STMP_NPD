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

echo json_encode([
    "result" => "success",
    "data" => [
        "total_barang" => $totalItems,
        "summary_list" => $summaryList,
        "available_trips" => [],
    ],
]);

$summaryStatement->close();
$dbConnection->close();
?>
