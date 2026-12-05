<?php
require_once "connection.php";

$requestId = isset($_POST['request_id']) ? (int)$_POST['request_id'] : 0;
$approvedStock = isset($_POST['stok']) ? (int)$_POST['stok'] : 10;
$approvedPrice = isset($_POST['harga']) ? (float)$_POST['harga'] : 0;

if ($requestId <= 0 || $approvedStock <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID request dan jumlah stok wajib valid",
    ]);
    exit();
}

$findStatement = $dbConnection->prepare("SELECT * FROM requests WHERE id = ?");
$findStatement->bind_param("i", $requestId);
$findStatement->execute();
$requestRow = $findStatement->get_result()->fetch_assoc();
$findStatement->close();

if (!$requestRow) {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Request tidak ditemukan",
    ]);
    $dbConnection->close();
    exit();
}

$tripId = (int)($requestRow['trip_id'] ?? 0);
if ($tripId <= 0) {
    $tripStatement = $dbConnection->prepare("SELECT id FROM trips WHERE status IN ('Live', 'Aktif') ORDER BY id DESC LIMIT 1");
    $tripStatement->execute();
    $activeTripRow = $tripStatement->get_result()->fetch_assoc();
    $tripId = (int)($activeTripRow['id'] ?? 0);
    $tripStatement->close();
}

if ($tripId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Belum ada trip aktif untuk menayangkan barang",
    ]);
    $dbConnection->close();
    exit();
}

if ($approvedPrice <= 0) {
    $approvedPrice = (float)$requestRow['perkiraan_harga'];
}

$dbConnection->begin_transaction();

try {
    // 1. Update status request ke ACC
    $updateStatement = $dbConnection->prepare("UPDATE requests SET status = 'ACC', stok_disetujui = ? WHERE id = ?");
    $updateStatement->bind_param("ii", $approvedStock, $requestId);
    $updateStatement->execute();
    $updateStatement->close();

    // 2. Masukkan barang baru ke katalog items agar langsung tayang
    $itemDescription = "Request dari penitip: " . ($requestRow['catatan'] ?? '');
    $referencePhoto = $requestRow['foto_referensi'] ?? '';

    $insertItemStatement = $dbConnection->prepare(
        "INSERT INTO items (trip_id, nama_barang, harga, stok, deskripsi, foto_url) VALUES (?, ?, ?, ?, ?, ?)"
    );
    $insertItemStatement->bind_param(
        "isdiss",
        $tripId,
        $requestRow['nama_barang'],
        $approvedPrice,
        $approvedStock,
        $itemDescription,
        $referencePhoto
    );
    $insertItemStatement->execute();
    $newItemId = (int)$insertItemStatement->insert_id;
    $insertItemStatement->close();

    // 3. Hubungkan ke kategori default (Kuliner)
    $defaultCategoryName = 'Kuliner';
    $categoryStatement = $dbConnection->prepare("SELECT id FROM categories WHERE nama_kategori = ? LIMIT 1");
    $categoryStatement->bind_param("s", $defaultCategoryName);
    $categoryStatement->execute();
    $categoryRow = $categoryStatement->get_result()->fetch_assoc();
    $categoryStatement->close();

    if ($categoryRow) {
        $categoryId = (int)$categoryRow['id'];
        $linkStatement = $dbConnection->prepare("INSERT IGNORE INTO item_categories (item_id, category_id) VALUES (?, ?)");
        $linkStatement->bind_param("ii", $newItemId, $categoryId);
        $linkStatement->execute();
        $linkStatement->close();
    }

    $dbConnection->commit();
    echo json_encode([
        "result" => "success",
        "message" => "Request berhasil disetujui & tayang di katalog",
        "item_id" => $newItemId,
    ]);
} catch (Exception $exception) {
    $dbConnection->rollback();
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyetujui request: " . $exception->getMessage(),
    ]);
}

$dbConnection->close();
?>
