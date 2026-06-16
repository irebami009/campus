<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include "db.php";
include "dishes_bootstrap.php";

ensure_dishes_table($conn);

$availableOnly = isset($_GET["available"]) && $_GET["available"] === "1";

if ($availableOnly) {
    $stmt = $conn->prepare("SELECT * FROM dishes WHERE available = 1 ORDER BY id DESC");
} else {
    $stmt = $conn->prepare("SELECT * FROM dishes ORDER BY id DESC");
}

$stmt->execute();
$result = $stmt->get_result();

$dishes = [];

while ($row = $result->fetch_assoc()) {
    $dishes[] = [
        "id" => (int)$row["id"],
        "name" => $row["name"],
        "price" => (float)$row["price"],
        "image" => $row["image"],
        "description" => $row["description"],
        "available" => (bool)$row["available"],
        "created_by" => $row["created_by"],
        "created_at" => $row["created_at"],
        "updated_at" => $row["updated_at"]
    ];
}

echo json_encode($dishes);
?>
