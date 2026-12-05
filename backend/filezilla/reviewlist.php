<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$jastiperId = isset($_GET['jastiper_id']) ? (int)$_GET['jastiper_id'] : 0;

$whereClause = "WHERE o.ratings IS NOT NULL";
$params = [];
$paramTypes = "";

if ($tripId > 0) {
    $whereClause .= " AND EXISTS (
        SELECT 1
        FROM order_details od_f
        JOIN items i_f ON od_f.item_id = i_f.id
        WHERE od_f.order_id = o.id AND i_f.trip_id = ?
    )";
    $params[] = $tripId;
    $paramTypes .= "i";
} elseif ($jastiperId > 0) {
    $whereClause .= " AND o.jastiper_id = ?";
    $params[] = $jastiperId;
    $paramTypes .= "i";
}

$sqlQuery = "SELECT o.id AS order_id,
                    o.order_code,
                    o.ratings AS rating,
                    o.komentar AS review_comment,
                    o.created_at,
                    up.nama AS penitip_nama,
                    (SELECT i_t.trip_id
                     FROM order_details od_t
                     JOIN items i_t ON od_t.item_id = i_t.id
                     WHERE od_t.order_id = o.id
                     LIMIT 1) AS trip_id,
                    (SELECT t.nama_trip
                     FROM order_details od_n
                     JOIN items i_n ON od_n.item_id = i_n.id
                     JOIN trips t ON i_n.trip_id = t.id
                     WHERE od_n.order_id = o.id
                     LIMIT 1) AS nama_trip,
                    (SELECT GROUP_CONCAT(CONCAT(od_s.nama_barang, ' x', od_s.qty) SEPARATOR ', ')
                     FROM order_details od_s
                     WHERE od_s.order_id = o.id) AS items_summary
             FROM orders o
             JOIN users up ON o.penitip_id = up.id
             $whereClause
             ORDER BY o.id DESC";

$statement = $dbConnection->prepare($sqlQuery);
if (!empty($params)) {
    $statement->bind_param($paramTypes, ...$params);
}
$statement->execute();
$result = $statement->get_result();

$reviews = [];
while ($row = $result->fetch_assoc()) {
    $reviews[] = [
        "id" => (int)$row['order_id'],
        "order_id" => (int)$row['order_id'],
        "trip_id" => isset($row['trip_id']) ? (int)$row['trip_id'] : 0,
        "order_code" => $row['order_code'],
        "penitip_nama" => $row['penitip_nama'],
        "nama_trip" => $row['nama_trip'] ?? 'Open Trip',
        "items_summary" => $row['items_summary'] ?? 'Barang Titipan',
        "rating" => (int)$row['rating'],
        "review_comment" => $row['review_comment'] ?? '',
        "created_at" => $row['created_at'],
    ];
}

echo json_encode([
    "result" => "success",
    "data" => $reviews,
]);

$statement->close();
$dbConnection->close();
?>
