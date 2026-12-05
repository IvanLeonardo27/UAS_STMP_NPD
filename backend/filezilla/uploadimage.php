<?php
require_once "connection.php";

// Upload gambar Base64: menerima 'id' (nama folder) dan 'image' (string base64)
// File disimpan di direktori images/[id]/[timestamp].png
$folderId = isset($_POST['id']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['id']) : 'general';
if ($folderId === '') {
    $folderId = 'general';
}

$base64Image = isset($_POST['image']) ? $_POST['image'] : '';

if ($base64Image === '') {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "String Base64 gambar tidak boleh kosong",
    ]);
    exit();
}

// Hapus awalan data:image/...;base64, jika ada
if (preg_match('/^data:image\/(\w+);base64,/', $base64Image)) {
    $base64Image = substr($base64Image, strpos($base64Image, ',') + 1);
}

$decodedImage = base64_decode($base64Image, true);
if ($decodedImage === false) {
    http_response_code(400);
    echo json_encode([
        "result" => "error",
        "message" => "Decode Base64 gagal",
    ]);
    exit();
}

$baseImagesDir = __DIR__ . "/images/";
if (!file_exists($baseImagesDir)) {
    @mkdir($baseImagesDir, 0777, true);
}

$targetDirectory = $baseImagesDir . $folderId . "/";
if (!file_exists($targetDirectory)) {
    @mkdir($targetDirectory, 0777, true);
}

if (!is_dir($targetDirectory) || !is_writable($targetDirectory)) {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Folder images/ di server belum memiliki izin tulis (set chmod 777 pada folder images di FileZilla).",
    ]);
    $dbConnection->close();
    exit();
}

$fileName = time() . "_" . mt_rand(1000, 9999) . ".png";
$filePath = $targetDirectory . $fileName;

if (file_put_contents($filePath, $decodedImage) !== false) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443);
    $protocol = $isHttps ? "https://" : "http://";
    $serverHost = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $folderPath = rtrim(dirname($_SERVER['REQUEST_URI'] ?? '/'), '/\\');
    $imageUrl = $protocol . $serverHost . $folderPath . "/images/" . $folderId . "/" . $fileName;

    echo json_encode([
        "result" => "success",
        "message" => "Upload gambar berhasil",
        "file_name" => $fileName,
        "image_url" => $imageUrl,
        "relative_path" => "images/" . $folderId . "/" . $fileName,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "result" => "error",
        "message" => "Gagal menyimpan file gambar ke server",
    ]);
}

$dbConnection->close();
?>
