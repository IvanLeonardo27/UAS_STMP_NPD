<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;

if ($tripId > 0) {
    $sqlQuery = "SELECT tc.*, t.nama_trip, u.nama AS jastiper_nama
                 FROM trip_checkins tc
                 JOIN trips t ON tc.trip_id = t.id
                 JOIN users u ON tc.jastiper_id = u.id
                 WHERE tc.trip_id = ?
                 ORDER BY tc.id DESC";
    $statement = $dbConnection->prepare($sqlQuery);
    $statement->bind_param("i", $tripId);
} else {
    $sqlQuery = "SELECT tc.*, t.nama_trip, u.nama AS jastiper_nama
                 FROM trip_checkins tc
                 JOIN trips t ON tc.trip_id = t.id
                 JOIN users u ON tc.jastiper_id = u.id
                 ORDER BY tc.id DESC";
    $statement = $dbConnection->prepare($sqlQuery);
}

$statement->execute();
$queryResult = $statement->get_result();

$checkinList = [];
$isFirstItem = true;

while ($checkinRow = $queryResult->fetch_assoc()) {
    $checkinRow['id'] = (int)$checkinRow['id'];
    $checkinRow['trip_id'] = (int)$checkinRow['trip_id'];
    $checkinRow['jastiper_id'] = (int)$checkinRow['jastiper_id'];
    $checkinRow['latitude'] = (float)$checkinRow['latitude'];
    $checkinRow['longitude'] = (float)$checkinRow['longitude'];
    $checkinRow['is_new'] = $isFirstItem;
    $isFirstItem = false;
    $checkinList[] = $checkinRow;
}

echo json_encode([
    "result" => "success",
    "data" => $checkinList,
]);

$statement->close();
$dbConnection->close();
?>
