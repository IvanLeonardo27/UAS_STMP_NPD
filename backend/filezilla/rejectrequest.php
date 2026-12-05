<?php
require_once "connection.php";

$requestId = isset($_POST['request_id']) ? (int)$_POST['request_id'] : 0;

if ($requestId <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "ID request tidak valid",
    ]);
    exit();
}

$statement = $dbConnection->prepare("UPDATE requests SET status = 'Ditolak' WHERE id = ?");
$statement->bind_param("i", $requestId);

if ($statement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Request berhasil ditolak",
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menolak request",
    ]);
}

$statement->close();
$dbConnection->close();
?>
