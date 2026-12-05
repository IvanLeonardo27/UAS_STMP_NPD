<?php
require_once "connection.php";

$userId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$fullName = isset($_POST['nama']) ? trim($_POST['nama']) : '';

if ($userId <= 0 || $fullName === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pengguna dan nama lengkap wajib diisi",
    ]);
    exit();
}

$statement = $dbConnection->prepare("UPDATE users SET nama = ? WHERE id = ?");
$statement->bind_param("si", $fullName, $userId);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Profil berhasil diperbarui",
        "nama" => $fullName,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui profil",
    ]);
}

$statement->close();
$dbConnection->close();
?>
