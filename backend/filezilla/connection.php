<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Konfigurasi koneksi Database MySQL Kampus (Ubaya)
// Ubah nilai di bawah ini jika pindah server / NRP
$databaseHost = "localhost";
$databaseUser = "react_160423189";
$databasePassword = "ubaya";
$databaseName = "react_160423189";

$dbConnection = new mysqli($databaseHost, $databaseUser, $databasePassword, $databaseName);

if ($dbConnection->connect_error) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal terhubung ke database: " . $dbConnection->connect_error,
    ]);
    exit();
}

$dbConnection->set_charset("utf8mb4");
?>
