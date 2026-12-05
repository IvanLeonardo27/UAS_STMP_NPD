<?php
require_once "connection.php";

$penitipId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

if ($penitipId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID penitip tidak valid",
    ]);
    exit();
}

// Ambil pasangan unik (jastiper, trip) di mana:
// 1. Trip berstatus 'Live'
// 2. Penitip pernah checkout barang dari trip tersebut ATAU request-nya di trip tersebut sudah di-ACC
$sqlQuery = "SELECT t.id AS trip_id,
                    t.nama_trip,
                    t.lokasi_tujuan,
                    t.tgl_berangkat,
                    t.tgl_kembali,
                    t.status,
                    u.id AS jastiper_id,
                    u.nama AS jastiper_nama,
                    COUNT(DISTINCT tc.id) AS checkin_count
             FROM trips t
             JOIN users u ON t.user_id = u.id
             LEFT JOIN trip_checkins tc ON tc.trip_id = t.id
             WHERE t.status = 'Live'
               AND (
                   EXISTS (
                       SELECT 1
                       FROM orders o
                       JOIN order_details od ON od.order_id = o.id
                       JOIN items i ON od.item_id = i.id
                       WHERE o.penitip_id = ? AND i.trip_id = t.id
                   )
                   OR EXISTS (
                       SELECT 1
                       FROM requests r
                       WHERE r.user_id = ? AND r.trip_id = t.id AND r.status = 'ACC'
                   )
               )
             GROUP BY t.id, u.id
             ORDER BY t.id DESC";

$statement = $dbConnection->prepare($sqlQuery);
$statement->bind_param("ii", $penitipId, $penitipId);
$statement->execute();
$queryResult = $statement->get_result();

$liveTrips = [];
while ($row = $queryResult->fetch_assoc()) {
    $row['trip_id'] = (int)$row['trip_id'];
    $row['jastiper_id'] = (int)$row['jastiper_id'];
    $row['checkin_count'] = (int)$row['checkin_count'];
    $liveTrips[] = $row;
}

echo json_encode([
    "result" => "success",
    "data" => $liveTrips,
]);

$statement->close();
$dbConnection->close();
?>
