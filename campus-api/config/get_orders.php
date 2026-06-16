<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include "db.php";

$result = $conn->query("SELECT * FROM orders ORDER BY id DESC");

$orders = [];

while ($row = $result->fetch_assoc()) {

    $orders[] = [
        "id" => $row["id"],

        // IMPORTANT: consistent naming
        "user" => $row["user_name"],

        "email" => $row["email"],

        "items" => json_decode($row["items"]),

        "total" => (float)$row["total"],

        "status" => $row["status"] ?? "Pending",

        "reference" => $row["reference"],

        // 🔥 FIX: ensure time always exists
        "created_at" => $row["created_at"] ?? null,

        "verification_code" => $row["verification_code"] ?? null
    ];
}

echo json_encode($orders);
?>