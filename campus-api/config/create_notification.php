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
$type = $data['type'] ?? 'order';
$target = $data['target'] ?? 'all';

$sql = "INSERT INTO notifications (title, message, type, target) VALUES (?, ?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ssss", $title, $message, $type, $target);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "error" => $stmt->error]);
}
?>