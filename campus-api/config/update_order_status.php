<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

include "db.php";

// ================= GET JSON INPUT =================
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

// ================= VALIDATION =================
if (!$data) {
    echo json_encode([
        "success" => false,
        "message" => "No data received"
    ]);
    exit;
}

$id = $data['id'] ?? null;
$status = $data['status'] ?? null;
$verification_code = $data['verification_code'] ?? null;

if (!$id || !$status) {
    echo json_encode([
        "success" => false,
        "message" => "Missing order ID or status"
    ]);
    exit;
}

// ================= UPDATE ORDER STATUS =================
$user_name = '';
$db_code = null;
$user_sql = "SELECT user_name, verification_code FROM orders WHERE id = ?";
$user_stmt = $conn->prepare($user_sql);
$user_stmt->bind_param("i", $id);
$user_stmt->execute();
$user_res = $user_stmt->get_result();
if ($user_row = $user_res->fetch_assoc()) {
    $user_name = $user_row['user_name'];
    $db_code = $user_row['verification_code'];
}
$user_stmt->close();

if ($status === "Completed") {
    if ($db_code !== null && trim($db_code) !== '') {
        if ($verification_code === null || trim($verification_code) === '' || trim($db_code) !== trim($verification_code)) {
            echo json_encode([
                "success" => false,
                "message" => "Incorrect verification code. Access denied."
            ]);
            exit;
        }
    }
}

$sql = "UPDATE orders SET status = ? WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("si", $status, $id);

if ($stmt->execute()) {
    if ($user_name) {
        $title = "Order Status: " . $status;
        $code_msg = "";
        if ($status === "Ready" && $db_code !== null && trim($db_code) !== '') {
            $code_msg = " Use pickup code: " . $db_code;
        }
        $message = "Hi " . $user_name . ", your order #" . $id . " is now " . strtolower($status) . "." . $code_msg;
        $type = "order";
        $created_at = date("Y-m-d H:i:s");
        $is_read = 0;

        $notif_sql = "INSERT INTO notifications (title, message, type, is_read, created_at, target) VALUES (?, ?, ?, ?, ?, ?)";
        $notif_stmt = $conn->prepare($notif_sql);
        $notif_stmt->bind_param("sssiss", $title, $message, $type, $is_read, $created_at, $user_name);
        $notif_stmt->execute();
        $notif_stmt->close();
    }

    echo json_encode([
        "success" => true,
        "message" => "Order status updated successfully",
        "id" => $id,
        "status" => $status
    ]);
} else {
    echo json_encode([
        "success" => false,
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>