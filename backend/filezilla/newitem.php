<?php
require_once "connection.php";

// Endpoint untuk menambah barang baru (item_id = 0) atau mengubah barang lama (item_id > 0)
$itemId = isset($_POST['item_id']) ? (int)$_POST['item_id'] : 0;
$tripId = isset($_POST['trip_id']) ? (int)$_POST['trip_id'] : 0;
$itemName = isset($_POST['nama_barang']) ? trim($_POST['nama_barang']) : '';
$itemPrice = isset($_POST['harga']) ? (float)$_POST['harga'] : 0;
$itemStock = isset($_POST['stok']) ? (int)$_POST['stok'] : 0;
$itemDescription = isset($_POST['deskripsi']) ? trim($_POST['deskripsi']) : '';
$photoUrl = isset($_POST['foto_url']) ? trim($_POST['foto_url']) : '';
$categoriesJson = isset($_POST['categories']) ? $_POST['categories'] : '[]';

if ($itemName === '' || $itemPrice <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Nama barang dan harga wajib diisi dengan benar",
    ]);
    exit();
}

if ($itemId <= 0 && $tripId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Trip tujuan barang wajib dipilih",
    ]);
    exit();
}

if (strpos($photoUrl, 'data:image/') === 0 || strlen($photoUrl) > 255) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "URL foto terlalu panjang (maksimal 255 karakter). Pastikan upload gambar ke server berhasil.",
    ]);
    exit();
}

$categoryNames = json_decode($categoriesJson, true);
if (!is_array($categoryNames) || count($categoryNames) === 0) {
    $categoryNames = ['Kuliner'];
}

$dbConnection->begin_transaction();

try {
    if ($itemId > 0) {
        $updateQuery = "UPDATE items
                        SET nama_barang = ?, harga = ?, stok = ?, deskripsi = ?, foto_url = ?
                        WHERE id = ?";
        $updateStatement = $dbConnection->prepare($updateQuery);
        $updateStatement->bind_param("sdissi", $itemName, $itemPrice, $itemStock, $itemDescription, $photoUrl, $itemId);
        $updateStatement->execute();
        $updateStatement->close();
    } else {
        $insertQuery = "INSERT INTO items (trip_id, nama_barang, harga, stok, deskripsi, foto_url)
                        VALUES (?, ?, ?, ?, ?, ?)";
        $insertStatement = $dbConnection->prepare($insertQuery);
        $insertStatement->bind_param("isdiss", $tripId, $itemName, $itemPrice, $itemStock, $itemDescription, $photoUrl);
        $insertStatement->execute();
        $itemId = (int)$insertStatement->insert_id;
        $insertStatement->close();
    }

    // Perbarui relasi multi-kategori (Many-to-Many)
    $clearCategoryStatement = $dbConnection->prepare("DELETE FROM item_categories WHERE item_id = ?");
    $clearCategoryStatement->bind_param("i", $itemId);
    $clearCategoryStatement->execute();
    $clearCategoryStatement->close();

    $findCategoryStatement = $dbConnection->prepare("SELECT id FROM categories WHERE nama_kategori = ?");
    $insertCategoryStatement = $dbConnection->prepare("INSERT INTO categories (nama_kategori) VALUES (?)");
    $linkCategoryStatement = $dbConnection->prepare("INSERT IGNORE INTO item_categories (item_id, category_id) VALUES (?, ?)");

    foreach ($categoryNames as $rawCategoryName) {
        $categoryName = trim((string)$rawCategoryName);
        if ($categoryName === '') {
            continue;
        }

        $findCategoryStatement->bind_param("s", $categoryName);
        $findCategoryStatement->execute();
        $categoryResult = $findCategoryStatement->get_result();

        if ($categoryResult->num_rows > 0) {
            $categoryId = (int)$categoryResult->fetch_assoc()['id'];
        } else {
            $insertCategoryStatement->bind_param("s", $categoryName);
            $insertCategoryStatement->execute();
            $categoryId = (int)$insertCategoryStatement->insert_id;
        }

        $linkCategoryStatement->bind_param("ii", $itemId, $categoryId);
        $linkCategoryStatement->execute();
    }

    $findCategoryStatement->close();
    $insertCategoryStatement->close();
    $linkCategoryStatement->close();

    $dbConnection->commit();
    echo json_encode([
        "result" => "success",
        "message" => "Barang berhasil disimpan",
        "item_id" => $itemId,
    ]);
} catch (Exception $exception) {
    $dbConnection->rollback();
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyimpan barang: " . $exception->getMessage(),
    ]);
}

$dbConnection->close();
?>
