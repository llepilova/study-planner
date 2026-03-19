<?php
session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) {
    echo json_encode([]);
    exit;
}

$user_id = $_SESSION['user_id'];
$result = $conn->query("SELECT * FROM notes WHERE user_id = $user_id ORDER BY created_at DESC");

$notes = [];
while ($row = $result->fetch_assoc()) {
    $notes[] = $row;
}

echo json_encode($notes);
$conn->close();
?>