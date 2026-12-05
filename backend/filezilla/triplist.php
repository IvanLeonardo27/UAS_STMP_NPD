<?php
require_once "connection.php";

$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
$statusFilter = isset($_GET['status']) ? trim($_GET['status']) : '';
$searchKeyword = isset($_GET['search']) ? trim($_GET['search']) : '';
$categoryFilter = isset($_GET['category']) ? trim($_GET['category']) : 'Semua';

// Mode 1: Ambil detail 1 trip beserta info jastiper dan daftar barangnya
if ($tripId > 0) {
    $tripQuery = "SELECT t.*, u.nama AS jastiper_nama
                  FROM trips t
                  JOIN users u ON t.user_id = u.id
                  WHERE t.id = ?";
    $tripStatement = $dbConnection->prepare($tripQuery);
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
                         t.nama_trip, t.lokasi_tujuan, t.status AS trip_status,
                         t.tgl_berangkat, t.tgl_kembali,
                         u.id AS jastiper_id, u.nama AS jastiper_nama,
                         GROUP_CONCAT(DISTINCT c.nama_kategori SEPARATOR ',') AS categories
                  FROM items i
                  JOIN trips t ON i.trip_id = t.id
                  JOIN users u ON t.user_id = u.id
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
        $itemRow['jastiper_id'] = (int)$itemRow['jastiper_id'];
        $itemRow['harga'] = (float)$itemRow['harga'];
        $itemRow['stok'] = (int)$itemRow['stok'];
        $itemRow['category_list'] = $itemRow['categories'] ? explode(',', $itemRow['categories']) : [];
        $tripItems[] = $itemRow;
    }

    $tripRow['items'] = $tripItems;
    $tripRow['item_count'] = count($tripItems);

    echo json_encode([
        "result" => "success",
        "data" => $tripRow,
    ]);

    $itemStatement->close();
    $dbConnection->close();
    exit();
}

// Mode 2: Ambil daftar trip (difilter di SQL berdasarkan user_id, status, search, atau kategori)
$sqlQuery = "SELECT t.*,
                    u.nama AS jastiper_nama,
                    COUNT(DISTINCT CASE WHEN i.is_active = 1 AND i.stok > 0 THEN i.id END) AS item_count
             FROM trips t
             JOIN users u ON t.user_id = u.id
             LEFT JOIN items i ON i.trip_id = t.id
             WHERE 1=1";

$queryParams = [];
$paramTypes = "";

if ($userId > 0) {
    $sqlQuery .= " AND t.user_id = ?";
    $queryParams[] = $userId;
    $paramTypes .= "i";
}

if ($statusFilter !== '' && in_array($statusFilter, ['Aktif', 'Live', 'Selesai'], true)) {
    $sqlQuery .= " AND t.status = ?";
    $queryParams[] = $statusFilter;
    $paramTypes .= "s";
}

if ($searchKeyword !== '') {
    $sqlQuery .= " AND (
        t.nama_trip LIKE ?
        OR t.lokasi_tujuan LIKE ?
        OR u.nama LIKE ?
        OR EXISTS (
            SELECT 1
            FROM items i2
            LEFT JOIN item_categories ic2 ON i2.id = ic2.item_id
            LEFT JOIN categories c2 ON ic2.category_id = c2.id
            WHERE i2.trip_id = t.id
              AND i2.is_active = 1
              AND i2.stok > 0
              AND (i2.nama_barang LIKE ? OR c2.nama_kategori LIKE ?)
        )
    )";
    $wildcard = "%" . $searchKeyword . "%";
    $queryParams[] = $wildcard;
    $queryParams[] = $wildcard;
    $queryParams[] = $wildcard;
    $queryParams[] = $wildcard;
    $queryParams[] = $wildcard;
    $paramTypes .= "sssss";
}

if ($categoryFilter !== '' && $categoryFilter !== 'Semua') {
    $sqlQuery .= " AND EXISTS (
        SELECT 1
        FROM items i3
        JOIN item_categories ic3 ON i3.id = ic3.item_id
        JOIN categories c3 ON ic3.category_id = c3.id
        WHERE i3.trip_id = t.id
          AND i3.is_active = 1
          AND i3.stok > 0
          AND c3.nama_kategori = ?
    )";
    $queryParams[] = $categoryFilter;
    $paramTypes .= "s";
}

$sqlQuery .= " GROUP BY t.id ORDER BY FIELD(t.status, 'Live', 'Aktif', 'Selesai'), t.id DESC";

$listStatement = $dbConnection->prepare($sqlQuery);
if (!empty($queryParams)) {
    $listStatement->bind_param($paramTypes, ...$queryParams);
}
$listStatement->execute();
$listResult = $listStatement->get_result();

$tripList = [];
while ($tripRow = $listResult->fetch_assoc()) {
    $tripRow['id'] = (int)$tripRow['id'];
    $tripRow['user_id'] = (int)$tripRow['user_id'];
    $tripRow['item_count'] = (int)$tripRow['item_count'];
    $tripList[] = $tripRow;
}

echo json_encode([
    "result" => "success",
    "data" => $tripList,
]);

$listStatement->close();
$dbConnection->close();
?>
