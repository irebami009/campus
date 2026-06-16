<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include "db.php";

// Check if verification_code column exists
$result = $conn->query("SHOW COLUMNS FROM orders LIKE 'verification_code'");
if ($result->num_rows == 0) {
    // Column doesn't exist, create it
    $alter = $conn->query("ALTER TABLE orders ADD COLUMN verification_code VARCHAR(10) DEFAULT NULL");
    if ($alter) {
        echo json_encode([
            "success" => true,
            "message" => "Column 'verification_code' successfully added to 'orders' table."
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Failed to add column: " . $conn->error
        ]);
    }
} else {
    echo json_encode([
        "success" => true,
        "message" => "Column 'verification_code' already exists."
    ]);
}

$conn->close();
?>
