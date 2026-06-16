<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

include "db.php";
include "dishes_bootstrap.php";

ensure_dishes_table($conn);

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "success" => false,
        "message" => "No JSON received"
    ]);
    exit;
}

$name = trim($data["name"] ?? "");
$price = (float)($data["price"] ?? 0);
$image = trim($data["image"] ?? "");
$description = trim($data["description"] ?? "");
$available = isset($data["available"]) ? (int)(bool)$data["available"] : 1;
$created_by = trim($data["created_by"] ?? "");
$created_at = date("Y-m-d H:i:s");

if ($name === "" || $price <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Dish name and a valid price are required"
    ]);
    exit;
}

$sql = "INSERT INTO dishes
        (name, price, image, description, available, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "sdssiss",
    $name,
    $price,
    $image,
    $description,
    $available,
    $created_by,
    $created_at
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Dish added",
        "id" => $stmt->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "error" => $stmt->error
    ]);
}
?>
