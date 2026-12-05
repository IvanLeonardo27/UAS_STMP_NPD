<?php
require_once "connection.php";

$itemId = isset($_GET['item_id']) ? (int)$_GET['item_id'] : 0;
$tripId = isset($_GET['trip_id']) ? (int)$_GET['trip_id'] : 0;
$searchKeyword = isset($_GET['search']) ? trim($_GET['search']) : '';
$categoryFilter = isset($_GET['category']) ? trim($_GET['category']) : 'Semua';

// Mode 1: Ambil detail 1 barang berdasarkan item_id
if ($itemId > 0) {
    $detailQuery = "SELECT i.id, i.trip_id, i.nama_barang, i.harga, i.stok, i.deskripsi, i.foto_url,
                           t.nama_trip, t.lokasi_tujuan, t.status AS trip_status,
                           t.tgl_berangkat, t.tgl_kembali,
                           u.id AS jastiper_id, u.nama AS jastiper_nama,
                           GROUP_CONCAT(c.nama_kategori SEPARATOR ',') AS categories
                    FROM items i
                    JOIN trips t ON i.trip_id = t.id
                    JOIN users u ON t.user_id = u.id
                    LEFT JOIN item_categories ic ON i.id = ic.item_id
                    LEFT JOIN categories c ON ic.category_id = c.id
                    WHERE i.id = ? AND i.is_active = 1
                    GROUP BY i.id";

    $detailStatement = $dbConnection->prepare($detailQuery);
    $detailStatement->bind_param("i", $itemId);
    $detailStatement->execute();
    $itemRow = $detailStatement->get_result()->fetch_assoc();

    if ($itemRow) {
        $itemRow['id'] = (int)$itemRow['id'];
        $itemRow['trip_id'] = (int)$itemRow['trip_id'];
        $itemRow['jastiper_id'] = (int)$itemRow['jastiper_id'];
        $itemRow['harga'] = (float)$itemRow['harga'];
        $itemRow['stok'] = (int)$itemRow['stok'];
        $itemRow['category_list'] = $itemRow['categories'] ? explode(',', $itemRow['categories']) : [];

        echo json_encode([
            "result" => "success",
            "data" => $itemRow,
        ]);
    } else {
        http_response_code(404);
        echo json_encode([
            "result" => "error",
            "message" => "Barang tidak ditemukan",
        ]);
    }

    $detailStatement->close();
    $dbConnection->close();
    exit();
}

// Mode 2: Ambil daftar barang katalog hanya dari trip berstatus 'Aktif'
$sqlQuery = "SELECT i.id, i.trip_id, i.nama_barang, i.harga, i.stok, i.deskripsi, i.foto_url,
                    t.nama_trip, t.lokasi_tujuan, t.status AS trip_status,
                    t.tgl_berangkat, t.tgl_kembali,
                    u.id AS jastiper_id, u.nama AS jastiper_nama,
                    GROUP_CONCAT(DISTINCT c.nama_kategori SEPARATOR ',') AS categories
             FROM items i
             JOIN trips t ON i.trip_id = t.id
             JOIN users u ON t.user_id = u.id
             LEFT JOIN item_categories ic ON i.id = ic.item_id
             LEFT JOIN categories c ON ic.category_id = c.id
             WHERE i.is_active = 1 AND t.status = 'Aktif' AND i.stok > 0";

$queryParams = [];
$paramTypes = "";

if ($tripId > 0) {
    $sqlQuery .= " AND i.trip_id = ?";
    $queryParams[] = $tripId;
    $paramTypes .= "i";
}

if ($searchKeyword !== '') {
    $sqlQuery .= " AND (
        i.nama_barang LIKE ?
        OR t.nama_trip LIKE ?
        OR t.lokasi_tujuan LIKE ?
        OR EXISTS (
            SELECT 1
            FROM item_categories ic2
            JOIN categories c2 ON ic2.category_id = c2.id
            WHERE ic2.item_id = i.id AND c2.nama_kategori LIKE ?
        )
    )";
    $wildcardText = "%" . $searchKeyword . "%";
    $queryParams[] = $wildcardText;
    $queryParams[] = $wildcardText;
    $queryParams[] = $wildcardText;
    $queryParams[] = $wildcardText;
    $paramTypes .= "ssss";
}

$sqlQuery .= " GROUP BY i.id";

if ($categoryFilter !== '' && $categoryFilter !== 'Semua') {
    $sqlQuery .= " HAVING FIND_IN_SET(?, categories) > 0";
    $queryParams[] = $categoryFilter;
    $paramTypes .= "s";
}

$sqlQuery .= " ORDER BY i.id DESC";

$statement = $dbConnection->prepare($sqlQuery);
if (!empty($queryParams)) {
    $statement->bind_param($paramTypes, ...$queryParams);
}
$statement->execute();
$queryResult = $statement->get_result();

$catalogItems = [];
while ($itemRow = $queryResult->fetch_assoc()) {
    $itemRow['id'] = (int)$itemRow['id'];
    $itemRow['trip_id'] = (int)$itemRow['trip_id'];
    $itemRow['jastiper_id'] = (int)$itemRow['jastiper_id'];
    $itemRow['harga'] = (float)$itemRow['harga'];
    $itemRow['stok'] = (int)$itemRow['stok'];
    $itemRow['category_list'] = $itemRow['categories'] ? explode(',', $itemRow['categories']) : [];
    $catalogItems[] = $itemRow;
}

echo json_encode([
    "result" => "success",
    "data" => $catalogItems,
]);

$statement->close();
$dbConnection->close();
?>
