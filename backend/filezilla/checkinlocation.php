<?php
require_once "connection.php";

$tripId = isset($_POST['trip_id']) ? (int)$_POST['trip_id'] : 0;
$jastiperId = isset($_POST['jastiper_id']) ? (int)$_POST['jastiper_id'] : 0;
$locationName = isset($_POST['nama_lokasi']) ? trim($_POST['nama_lokasi']) : '';
$latitude = isset($_POST['latitude']) ? (float)$_POST['latitude'] : 0.0;
$longitude = isset($_POST['longitude']) ? (float)$_POST['longitude'] : 0.0;
$selfiePhotoUrl = isset($_POST['foto_selfie_url']) ? trim($_POST['foto_selfie_url']) : '';
$checkinTime = date("H:i");

if ($tripId <= 0 || $jastiperId <= 0 || $locationName === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Data trip, jastiper, dan nama lokasi wajib diisi",
    ]);
    exit();
}

if (strpos($selfiePhotoUrl, 'data:image/') === 0 || strlen($selfiePhotoUrl) > 255) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "URL foto selfie terlalu panjang (maksimal 255 karakter). Pastikan upload gambar ke server berhasil.",
    ]);
    exit();
}

// Pastikan trip masih berstatus 'Live' sebelum check-in GPS
$tripStatement = $dbConnection->prepare("SELECT status FROM trips WHERE id = ?");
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

if ($tripRow['status'] !== 'Live') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Check-in GPS hanya dapat dilakukan saat trip berstatus Live",
    ]);
    $dbConnection->close();
    exit();
}

// Kolom waktu_checkin bertipe varchar(20) NOT NULL pada database kampus
$sqlQuery = "INSERT INTO trip_checkins (trip_id, jastiper_id, nama_lokasi, latitude, longitude, foto_selfie_url, waktu_checkin)
             VALUES (?, ?, ?, ?, ?, ?, ?)";
$statement = $dbConnection->prepare($sqlQuery);
$statement->bind_param("iisddss", $tripId, $jastiperId, $locationName, $latitude, $longitude, $selfiePhotoUrl, $checkinTime);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Check-in GPS dan foto selfie berhasil disimpan",
        "checkin_id" => (int)$statement->insert_id,
        "waktu_checkin" => $checkinTime,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyimpan check-in GPS",
    ]);
}

$statement->close();
$dbConnection->close();
?>
