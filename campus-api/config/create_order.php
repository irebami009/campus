<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

include "db.php";

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    echo json_encode([
        "success" => false,
        "message" => "No JSON received"
    ]);
    exit;
}

$user_name = $data['user_name'] ?? '';
$email = $data['email'] ?? '';
$items = json_encode($data['items'] ?? []);
$total = $data['total'] ?? 0;
$reference = $data['reference'] ?? '';
$status = "Pending";
$created_at = date("Y-m-d H:i:s");
$verification_code = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);

/* =========================
   1. INSERT ORDER
========================= */
$sql = "INSERT INTO orders 
        (user_name, email, items, total, reference, status, created_at, verification_code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "sssissss",
    $user_name,
    $email,
    $items,
    $total,
    $reference,
    $status,
    $created_at,
    $verification_code
);

if ($stmt->execute()) {

    /* =========================
       2. CREATE NOTIFICATION
    ========================= */
    $title = "New Order Placed";
    $message = $user_name . " placed an order worth ₦" . $total;
    $type = "order";
    $is_read = 0;
    $target = "staff";

    $notif_sql = "INSERT INTO notifications 
        (title, message, type, is_read, created_at, target)
        VALUES (?, ?, ?, ?, ?, ?)";

    $notif_stmt = $conn->prepare($notif_sql);
    $notif_stmt->bind_param(
        "sssiss",
        $title,
        $message,
        $type,
        $is_read,
        $created_at,
        $target
    );

    $notif_stmt->execute();

    echo json_encode([
        "success" => true,
        "message" => "Order saved + notification sent",
        "created_at" => $created_at
    ]);

} else {
    echo json_encode([
        "success" => false,
        "error" => $stmt->error
    ]);
}
?>