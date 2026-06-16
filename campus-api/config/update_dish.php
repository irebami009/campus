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

$id = (int)($data["id"] ?? 0);

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Missing dish ID"
    ]);
    exit;
}

$fields = [];
$types = "";
$values = [];

if (array_key_exists("name", $data)) {
    $fields[] = "name = ?";
    $types .= "s";
    $values[] = trim($data["name"]);
}

if (array_key_exists("price", $data)) {
    $fields[] = "price = ?";
    $types .= "d";
    $values[] = (float)$data["price"];
}

if (array_key_exists("image", $data)) {
    $fields[] = "image = ?";
    $types .= "s";
    $values[] = trim($data["image"]);
}

if (array_key_exists("description", $data)) {
    $fields[] = "description = ?";
    $types .= "s";
    $values[] = trim($data["description"]);
}

if (array_key_exists("available", $data)) {
    $fields[] = "available = ?";
    $types .= "i";
    $values[] = (int)(bool)$data["available"];
}

if (count($fields) === 0) {
    echo json_encode([
        "success" => false,
        "message" => "No dish updates provided"
    ]);
    exit;
}

$fields[] = "updated_at = ?";
$types .= "s";
$values[] = date("Y-m-d H:i:s");

$sql = "UPDATE dishes SET " . implode(", ", $fields) . " WHERE id = ?";
$types .= "i";
$values[] = $id;

$stmt = $conn->prepare($sql);
$stmt->bind_param($types, ...$values);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Dish updated"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "error" => $stmt->error
    ]);
}
?>
