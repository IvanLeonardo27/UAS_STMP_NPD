<?php
require_once "connection.php";

$penitipId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$totalAmount = isset($_POST['total_harga']) ? (float)$_POST['total_harga'] : 0;
$itemsJson = isset($_POST['items']) ? $_POST['items'] : '[]';

$cartItems = json_decode($itemsJson, true);

if ($penitipId <= 0 || !is_array($cartItems) || count($cartItems) === 0 || $totalAmount <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Keranjang kosong atau total belanja tidak valid",
    ]);
    exit();
}

// 1. Validasi setiap barang pada keranjang: trip harus masih berstatus 'Aktif' dan stok mencukupi
$validateItemStatement = $dbConnection->prepare(
    "SELECT i.id, i.nama_barang, i.stok, i.is_active, t.status AS trip_status, t.nama_trip
     FROM items i
     JOIN trips t ON i.trip_id = t.id
     WHERE i.id = ?"
);

$inactiveTripItemIds = [];
$inactiveTripItemNames = [];

foreach ($cartItems as $cartItem) {
    $itemId = (int)($cartItem['item_id'] ?? 0);
    $quantity = max(1, (int)($cartItem['qty'] ?? 1));

    $validateItemStatement->bind_param("i", $itemId);
    $validateItemStatement->execute();
    $itemRow = $validateItemStatement->get_result()->fetch_assoc();

    if (!$itemRow || (int)$itemRow['is_active'] !== 1 || $itemRow['trip_status'] !== 'Aktif') {
        $inactiveTripItemIds[] = $itemId;
        $inactiveTripItemNames[] = $itemRow ? $itemRow['nama_barang'] : ($cartItem['nama_barang'] ?? "Barang #$itemId");
    } elseif ((int)$itemRow['stok'] < $quantity) {
        $validateItemStatement->close();
        http_response_code(400);
        echo json_encode([
            "result" => "error",
            "message" => "Stok untuk \"{$itemRow['nama_barang']}\" tidak mencukupi (tersisa {$itemRow['stok']}).",
        ]);
        $dbConnection->close();
        exit();
    }
}
$validateItemStatement->close();

if (count($inactiveTripItemIds) > 0) {
    http_response_code(400);
    $namesText = implode(", ", $inactiveTripItemNames);
    echo json_encode([
        "result" => "error",
        "message" => "Barang berikut berasal dari trip yang sudah tidak Aktif (Live/Selesai) dan tidak dapat di-checkout: $namesText.",
        "invalid_item_ids" => $inactiveTripItemIds,
    ]);
    $dbConnection->close();
    exit();
}

// 2. Cek saldo penitip
$buyerStatement = $dbConnection->prepare("SELECT saldo FROM users WHERE id = ?");
$buyerStatement->bind_param("i", $penitipId);
$buyerStatement->execute();
$buyerRow = $buyerStatement->get_result()->fetch_assoc();
$buyerStatement->close();

if (!$buyerRow || (float)$buyerRow['saldo'] < $totalAmount) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Saldo tidak mencukupi untuk melakukan checkout",
    ]);
    $dbConnection->close();
    exit();
}

$dbConnection->begin_transaction();

try {
    // 3. Potong saldo penitip (Escrow)
    $deductStatement = $dbConnection->prepare("UPDATE users SET saldo = saldo - ? WHERE id = ?");
    $deductStatement->bind_param("di", $totalAmount, $penitipId);
    $deductStatement->execute();
    $deductStatement->close();

    // 4. Ambil jastiper_id dan nama_trip dari barang pertama pada keranjang
    $firstItemId = (int)($cartItems[0]['item_id'] ?? 0);
    $tripLookupQuery = "SELECT t.user_id AS jastiper_id, t.nama_trip, u.nama AS jastiper_nama
                        FROM items i
                        JOIN trips t ON i.trip_id = t.id
                        JOIN users u ON t.user_id = u.id
                        WHERE i.id = ?";
    $tripLookupStatement = $dbConnection->prepare($tripLookupQuery);
    $tripLookupStatement->bind_param("i", $firstItemId);
    $tripLookupStatement->execute();
    $tripInfoRow = $tripLookupStatement->get_result()->fetch_assoc();
    $tripLookupStatement->close();

    if (!$tripInfoRow) {
        throw new Exception("Data trip atau jastiper untuk barang ini tidak ditemukan");
    }

    $jastiperId = (int)$tripInfoRow['jastiper_id'];
    $tripName = $tripInfoRow['nama_trip'];
    $jastiperName = $tripInfoRow['jastiper_nama'];

    // 5. Buat header pesanan di tabel orders
    $orderCode = "JTG-" . str_pad((string)random_int(100, 9999), 4, "0", STR_PAD_LEFT);
    $orderStatement = $dbConnection->prepare(
        "INSERT INTO orders (order_code, penitip_id, jastiper_id, total_harga, status)
         VALUES (?, ?, ?, ?, 'Dipesan')"
    );
    $orderStatement->bind_param("siid", $orderCode, $penitipId, $jastiperId, $totalAmount);
    $orderStatement->execute();
    $orderId = (int)$orderStatement->insert_id;
    $orderStatement->close();

    // 6. Simpan rincian barang ke order_details dan kurangi stok items
    $itemLookupStatement = $dbConnection->prepare("SELECT nama_barang, harga FROM items WHERE id = ?");
    $insertDetailStatement = $dbConnection->prepare(
        "INSERT INTO order_details (order_id, item_id, nama_barang, harga, qty, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $reduceStockStatement = $dbConnection->prepare(
        "UPDATE items SET stok = GREATEST(0, stok - ?) WHERE id = ?"
    );

    $orderDetails = [];

    foreach ($cartItems as $cartItem) {
        $itemId = (int)($cartItem['item_id'] ?? 0);
        $quantity = max(1, (int)($cartItem['qty'] ?? 1));
        $unitPrice = (float)($cartItem['price'] ?? ($cartItem['harga'] ?? 0));

        $itemLookupStatement->bind_param("i", $itemId);
        $itemLookupStatement->execute();
        $itemRow = $itemLookupStatement->get_result()->fetch_assoc();

        $itemName = $itemRow ? $itemRow['nama_barang'] : ($cartItem['nama_barang'] ?? 'Barang Titipan');
        if ($unitPrice <= 0 && $itemRow) {
            $unitPrice = (float)$itemRow['harga'];
        }
        $subtotal = $unitPrice * $quantity;

        $insertDetailStatement->bind_param("iisdid", $orderId, $itemId, $itemName, $unitPrice, $quantity, $subtotal);
        $insertDetailStatement->execute();
        $detailId = (int)$insertDetailStatement->insert_id;

        $reduceStockStatement->bind_param("ii", $quantity, $itemId);
        $reduceStockStatement->execute();

        $orderDetails[] = [
            "id" => $detailId,
            "order_id" => $orderId,
            "item_id" => $itemId,
            "nama_barang" => $itemName,
            "harga" => $unitPrice,
            "qty" => $quantity,
            "subtotal" => $subtotal,
        ];
    }

    $itemLookupStatement->close();
    $insertDetailStatement->close();
    $reduceStockStatement->close();

    // 7. Ambil saldo penitip terbaru
    $newSaldoStatement = $dbConnection->prepare("SELECT saldo FROM users WHERE id = ?");
    $newSaldoStatement->bind_param("i", $penitipId);
    $newSaldoStatement->execute();
    $updatedBalance = (float)($newSaldoStatement->get_result()->fetch_assoc()['saldo'] ?? 0);
    $newSaldoStatement->close();

    $dbConnection->commit();

    echo json_encode([
        "result" => "success",
        "message" => "Checkout saldo berhasil",
        "order_code" => $orderCode,
        "order_id" => $orderId,
        "new_saldo" => $updatedBalance,
        "data" => [
            "id" => $orderId,
            "order_code" => $orderCode,
            "penitip_id" => $penitipId,
            "jastiper_id" => $jastiperId,
            "total_harga" => $totalAmount,
            "status" => "Dipesan",
            "is_saldo_released" => 0,
            "created_at" => date('Y-m-d H:i:s'),
            "jastiper_nama" => $jastiperName,
            "nama_trip" => $tripName,
            "details" => $orderDetails,
        ],
    ]);
} catch (Exception $exception) {
    $dbConnection->rollback();
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Checkout gagal: " . $exception->getMessage(),
    ]);
}

$dbConnection->close();
?>
