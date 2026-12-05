<?php
require_once "connection.php";

$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$password = isset($_POST['password']) ? trim($_POST['password']) : '';

if ($email === '' || $password === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Email dan kata sandi wajib diisi",
    ]);
    exit();
}

$sqlQuery = "SELECT id, nama, email, password, role, saldo FROM users WHERE email = ?";
$statement = $dbConnection->prepare($sqlQuery);
$statement->bind_param("s", $email);
$statement->execute();
$queryResult = $statement->get_result();

if ($queryResult->num_rows > 0) {
    $userRow = $queryResult->fetch_assoc();

    if ($userRow['password'] === $password) {
        unset($userRow['password']);
        $userRow['id'] = (int)$userRow['id'];
        $userRow['saldo'] = (float)$userRow['saldo'];

        echo json_encode([
            "result" => "success",
            "message" => "Login berhasil",
            "data" => $userRow,
        ]);
    } else {
        http_response_code(401);
        echo json_encode([
            "result" => "error",
            "message" => "Kata sandi salah",
        ]);
    }
} else {
    http_response_code(404);
    echo json_encode([
        "result" => "error",
        "message" => "Email tidak terdaftar",
    ]);
}

$statement->close();
$dbConnection->close();
?>
