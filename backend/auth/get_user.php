<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['username' => null, 'error' => 'not logged in']);
    exit;
}

$username = $_SESSION['username'] ?? 'Студент';
echo json_encode(['username' => $username]);
?>