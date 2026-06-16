<?php

$host = "localhost";
$user = "root";
$password = "";
$dbname = "campus_life_hub";

$conn = new mysqli($host, $user, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]));
}

?>