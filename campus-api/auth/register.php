<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

include "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$name = $data['name'] ?? "";
$email = $data['email'] ?? "";
$password = $data['password'] ?? "";
$matric = $data['matric'] ?? "";
$department = $data['department'] ?? "";
$role = $data['role'] ?? "student";

if (!$name || !$email || !$password || !$matric || !$department) {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

// check duplicate email
$check = $conn->query("SELECT * FROM users WHERE email='$email'");

if ($check->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Email already exists"
    ]);
    exit;
}

// hash password
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// insert user
$sql = "INSERT INTO users (name, email, password, matric, department, role)
        VALUES ('$name', '$email', '$hashedPassword', '$matric', '$department', '$role')";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "User registered successfully",
        "data" => [
            "role" => $role,
            "name" => $name,
            "email" => $email,
            "matric" => $matric,
            "department" => $department
        ]
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Registration failed"
    ]);
}
?>