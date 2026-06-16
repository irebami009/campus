<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$title = $data['title'] ?? '';
$message = $data['message'] ?? '';
$created_by = $data['created_by'] ?? 'Cafeteria Staff';

if (empty($title) || empty($message)) {
    echo json_encode(["success" => false, "message" => "Title and message are required"]);
    exit;
}

$sql = "INSERT INTO announcements (title, message, created_by) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("sss", $title, $message, $created_by);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "id" => $stmt->insert_id]);
} else {
    echo json_encode(["success" => false, "error" => $stmt->error]);
}
?>
