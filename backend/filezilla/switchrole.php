<?php
require_once "connection.php";

$userId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$newRole = isset($_POST['role']) ? trim($_POST['role']) : '';

if ($userId <= 0 || ($newRole !== 'Penitip' && $newRole !== 'Jastiper')) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pengguna atau peran tidak valid",
    ]);
    exit();
}

$statement = $dbConnection->prepare("UPDATE users SET role = ? WHERE id = ?");
$statement->bind_param("si", $newRole, $userId);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Peran berhasil diperbarui",
        "role" => $newRole,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal memperbarui peran",
    ]);
}

$statement->close();
$dbConnection->close();
?>
