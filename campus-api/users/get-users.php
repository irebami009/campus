<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include "../config/db.php";

// 🔥 ORDER BY id DESC = newest users first
$sql = "SELECT id, name, email, role, matric, department, status 
        FROM users 
        ORDER BY id DESC";

$result = $conn->query($sql);

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $users
]);