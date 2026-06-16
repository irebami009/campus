<?php
function ensure_dishes_table($conn) {
    $sql = "CREATE TABLE IF NOT EXISTS dishes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        price DECIMAL(10,2) NOT NULL DEFAULT 0,
        image VARCHAR(500) DEFAULT '',
        description TEXT,
        available TINYINT(1) NOT NULL DEFAULT 1,
        created_by VARCHAR(120) DEFAULT '',
        created_at DATETIME NOT NULL,
        updated_at DATETIME DEFAULT NULL
    )";

    if (!$conn->query($sql)) {
        echo json_encode([
            "success" => false,
            "message" => "Unable to prepare dishes table",
            "error" => $conn->error
        ]);
        exit;
    }
}
?>
