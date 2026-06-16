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

$email = $data['email'] ?? "";
$password = $data['password'] ?? "";
$passkey = $data['passkey'] ?? ""; // ✅ ADDED

/* ===============================
   VALIDATION
================================= */
if (!$email || !$password) {
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required",
        "data" => null
    ]);
    exit;
}

/* ===============================
   SAFE QUERY (PREPARED STATEMENT)
================================= */
$stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "User not found",
        "data" => null
    ]);
    exit;
}

$user = $result->fetch_assoc();

/* ===============================
   SUSPEND CHECK
================================= */
if (($user['status'] ?? '') === 'suspended') {
    echo json_encode([
        "success" => false,
        "message" => "Your account has been suspended by the administrator.",
        "data" => null
    ]);
    exit;
}

/* ===============================
   VERIFY PASSWORD
================================= */
if (!password_verify($password, $user['password'])) {
    echo json_encode([
        "success" => false,
        "message" => "Incorrect password",
        "data" => null
    ]);
    exit;
}

/* ===============================
   PASSKEY CHECK (ADMIN & STAFF ONLY)
================================= */
$ADMIN_PASSKEY = "SECRET"; // 🔐 change this anytime
$role = $user['role'];

if ($role === "admin" || $role === "staff") {

    if ($passkey !== $ADMIN_PASSKEY) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid admin/cafeteria passkey",
            "data" => null
        ]);
        exit;
    }
}

/* ===============================
   SUCCESS RESPONSE
================================= */
echo json_encode([
    "success" => true,
    "message" => "Login successful",
    "data" => [
        "id" => $user['id'],
        "name" => $user['name'],
        "email" => $user['email'],
        "role" => $user['role']
    ]
]);
?>