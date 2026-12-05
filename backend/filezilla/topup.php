<?php
require_once "connection.php";

$userId = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$topupAmount = isset($_POST['amount']) ? (float)$_POST['amount'] : 0;

if ($userId <= 0 || $topupAmount <= 0) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Nominal topup tidak valid",
    ]);
    exit();
}

$updateStatement = $dbConnection->prepare("UPDATE users SET saldo = saldo + ? WHERE id = ?");
$updateStatement->bind_param("di", $topupAmount, $userId);

if ($updateStatement->execute()) {
    $saldoStatement = $dbConnection->prepare("SELECT saldo FROM users WHERE id = ?");
    $saldoStatement->bind_param("i", $userId);
    $saldoStatement->execute();
    $saldoRow = $saldoStatement->get_result()->fetch_assoc();
    $updatedBalance = $saldoRow ? (float)$saldoRow['saldo'] : 0.0;
    $saldoStatement->close();

    echo json_encode([
        "result" => "success",
        "message" => "Topup saldo berhasil",
        "saldo" => $updatedBalance,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal melakukan topup saldo",
    ]);
}

$updateStatement->close();
$dbConnection->close();
?>
