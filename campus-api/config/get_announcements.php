<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

include "db.php";

$sql = "SELECT * FROM announcements ORDER BY created_at DESC";
$res = $conn->query($sql);

$announcements = [];
if ($res) {
    while ($row = $res->fetch_assoc()) {
        $announcements[] = $row;
    }
}

echo json_encode($announcements);
?>
