<?php
require_once "connection.php";

$jastiperId = isset($_GET['jastiper_id']) ? (int)$_GET['jastiper_id'] : 0;
$tripFilter = isset($_GET['trip_filter']) ? trim($_GET['trip_filter']) : 'Semua';

$baseWhere = "WHERE o.status <> 'Selesai'";
$baseParams = [];
$baseTypes = "";

if ($jastiperId > 0) {
    $baseWhere .= " AND o.jastiper_id = ?";
    $baseParams[] = $jastiperId;
    $baseTypes .= "i";
}

// 1. Ambil daftar nama trip yang punya pesanan aktif (lewat order_details -> items -> trips)
$tripsQuery = "SELECT DISTINCT t.nama_trip
               FROM order_details od
               JOIN orders o ON od.order_id = o.id
               JOIN items i ON od.item_id = i.id
               JOIN trips t ON i.trip_id = t.id
               $baseWhere";

$tripsStatement = $dbConnection->prepare($tripsQuery);
if (!empty($baseParams)) {
    $tripsStatement->bind_param($baseTypes, ...$baseParams);
}
$tripsStatement->execute();
$tripsResult = $tripsStatement->get_result();

$availableTrips = [];
while ($tripRow = $tripsResult->fetch_assoc()) {
    if (!empty($tripRow['nama_trip'])) {
        $availableTrips[] = $tripRow['nama_trip'];
    }
}
$tripsStatement->close();

// 2. Ambil rekap kuantitas barang aktif per nama_barang
$summaryWhere = $baseWhere;
$summaryParams = $baseParams;
$summaryTypes = $baseTypes;

if ($tripFilter !== '' && $tripFilter !== 'Semua') {
    $summaryWhere .= " AND t.nama_trip LIKE ?";
    $summaryParams[] = "%" . $tripFilter . "%";
    $summaryTypes .= "s";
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
                 LEFT JOIN items i ON od.item_id = i.id
                 LEFT JOIN trips t ON i.trip_id = t.id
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
        "available_trips" => $availableTrips,
    ],
]);

$summaryStatement->close();
$dbConnection->close();
?>
