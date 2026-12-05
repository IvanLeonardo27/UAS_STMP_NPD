<?php
require_once "connection.php";

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

if ($userId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID pengguna tidak valid",
    ]);
    exit();
}

$statement = $dbConnection->prepare("SELECT saldo FROM users WHERE id = ?");
$statement->bind_param("i", $userId);
$statement->execute();
$userRow = $statement->get_result()->fetch_assoc();

if ($userRow) {
    echo json_encode([
        "result" => "success",
        "saldo" => (float)$userRow['saldo'],
    ]);
} else {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Pengguna tidak ditemukan",
    ]);
}

$statement->close();
$dbConnection->close();
?>
