<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

// Mode 1: Ambil detail 1 trip beserta daftar barangnya
if ($tripId > 0) {
    $tripStatement = $dbConnection->prepare("SELECT * FROM trips WHERE id = ?");
    $tripStatement->bind_param("i", $tripId);
    $tripStatement->execute();
    $tripRow = $tripStatement->get_result()->fetch_assoc();
    $tripStatement->close();

    if (!$tripRow) {
        http_response_code(404);
        echo json_encode([
            "result" => "error",
            "message" => "Trip tidak ditemukan",
        ]);
        $dbConnection->close();
        exit();
    }

    $tripRow['id'] = (int)$tripRow['id'];
    $tripRow['user_id'] = (int)$tripRow['user_id'];

    $itemQuery = "SELECT i.id, i.trip_id, i.nama_barang, i.harga, i.stok, i.deskripsi, i.foto_url,
                         GROUP_CONCAT(c.nama_kategori SEPARATOR ',') AS categories
                  FROM items i
                  LEFT JOIN item_categories ic ON i.id = ic.item_id
                  LEFT JOIN categories c ON ic.category_id = c.id
                  WHERE i.trip_id = ? AND i.is_active = 1
                  GROUP BY i.id
                  ORDER BY i.id DESC";

    $itemStatement = $dbConnection->prepare($itemQuery);
    $itemStatement->bind_param("i", $tripId);
    $itemStatement->execute();
    $itemResult = $itemStatement->get_result();

    $tripItems = [];
    while ($itemRow = $itemResult->fetch_assoc()) {
        $itemRow['id'] = (int)$itemRow['id'];
        $itemRow['trip_id'] = (int)$itemRow['trip_id'];
        $itemRow['harga'] = (float)$itemRow['harga'];
        $itemRow['stok'] = (int)$itemRow['stok'];
        $itemRow['category_list'] = $itemRow['categories'] ? explode(',', $itemRow['categories']) : [];
        $tripItems[] = $itemRow;
    }

    $tripRow['items'] = $tripItems;

    echo json_encode([
        "result" => "success",
        "data" => $tripRow,
    ]);

    $itemStatement->close();
    $dbConnection->close();
    exit();
}

// Mode 2: Ambil semua daftar trip (bisa difilter berdasarkan user_id jastiper)
if ($userId > 0) {
    $listStatement = $dbConnection->prepare("SELECT * FROM trips WHERE user_id = ? ORDER BY id DESC");
    $listStatement->bind_param("i", $userId);
} else {
    $listStatement = $dbConnection->prepare("SELECT * FROM trips ORDER BY id DESC");
}

$listStatement->execute();
$listResult = $listStatement->get_result();

$tripList = [];
while ($tripRow = $listResult->fetch_assoc()) {
    $tripRow['id'] = (int)$tripRow['id'];
    $tripRow['user_id'] = (int)$tripRow['user_id'];
    $tripList[] = $tripRow;
}

echo json_encode([
    "result" => "success",
    "data" => $tripList,
]);

$listStatement->close();
$dbConnection->close();
?>
