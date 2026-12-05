<?php
require_once "connection.php";

$fullName = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$password = isset($_POST['password']) ? trim($_POST['password']) : '';
$role = isset($_POST['role']) ? trim($_POST['role']) : 'Penitip';

if ($fullName === '' || $email === '' || $password === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Semua kolom wajib diisi",
    ]);
    exit();
}

if ($role !== 'Penitip' && $role !== 'Jastiper') {
    $role = 'Penitip';
}

// Cek apakah email sudah terdaftar
$checkStatement = $dbConnection->prepare("SELECT id FROM users WHERE email = ?");
$checkStatement->bind_param("s", $email);
$checkStatement->execute();
if ($checkStatement->get_result()->num_rows > 0) {
    http_response_code(409);
    echo json_encode([
        "result" => "error",
        "message" => "Email sudah digunakan",
    ]);
    $checkStatement->close();
    $dbConnection->close();
    exit();
}
$checkStatement->close();

$initialBalance = ($role === 'Jastiper') ? 1250000.00 : 350000.00;
$sqlQuery = "INSERT INTO users (nama, email, password, role, saldo) VALUES (?, ?, ?, ?, ?)";
$insertStatement = $dbConnection->prepare($sqlQuery);
$insertStatement->bind_param("ssssd", $fullName, $email, $password, $role, $initialBalance);

if ($insertStatement->execute()) {
    echo json_encode([
        "result" => "success",
        "message" => "Pendaftaran akun berhasil",
        "data" => [
            "id" => (int)$insertStatement->insert_id,
            "nama" => $fullName,
            "email" => $email,
            "role" => $role,
            "saldo" => $initialBalance,
        ],
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal mendaftar",
    ]);
}

$insertStatement->close();
$dbConnection->close();
?>
