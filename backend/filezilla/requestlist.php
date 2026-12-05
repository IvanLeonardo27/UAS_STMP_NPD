<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$jastiperId = isset($_GET['jastiper_id']) ? (int)$_GET['jastiper_id'] : 0;

if ($tripId > 0) {
    $sqlQuery = "SELECT r.*, u.nama AS pemohon_nama, t.nama_trip
                 FROM requests r
                 JOIN users u ON r.user_id = u.id
                 LEFT JOIN trips t ON r.trip_id = t.id
                 WHERE r.trip_id = ?
                 ORDER BY r.id DESC";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("i", $tripId);
} elseif ($jastiperId > 0) {
    $sqlQuery = "SELECT r.*, u.nama AS pemohon_nama, t.nama_trip
                 FROM requests r
                 JOIN users u ON r.user_id = u.id
                 LEFT JOIN trips t ON r.trip_id = t.id
                 WHERE t.user_id = ?
                 ORDER BY r.id DESC";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("i", $jastiperId);
} else {
    $sqlQuery = "SELECT r.*, u.nama AS pemohon_nama, t.nama_trip
                 FROM requests r
                 JOIN users u ON r.user_id = u.id
                 LEFT JOIN trips t ON r.trip_id = t.id
                 ORDER BY r.id DESC";
    $statement = $dbConnection->prepare($sqlQuery);
}

$statement->execute();
$queryResult = $statement->get_result();

$requestList = [];
while ($requestRow = $queryResult->fetch_assoc()) {
    $requestRow['id'] = (int)$requestRow['id'];
    $requestRow['user_id'] = (int)$requestRow['user_id'];
    $requestRow['trip_id'] = (int)($requestRow['trip_id'] ?? 0);
    $requestRow['perkiraan_harga'] = (float)$requestRow['perkiraan_harga'];
    $requestRow['stok_disetujui'] = (int)$requestRow['stok_disetujui'];
    $requestList[] = $requestRow;
}

echo json_encode([
    "result" => "success",
    "data" => $requestList,
]);

$statement->close();
$dbConnection->close();
?>
