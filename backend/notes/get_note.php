<?php
session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) exit;

$user_id = $_SESSION['user_id'];
$id = intval($_GET['id']);

$result = $conn->query("SELECT * FROM notes WHERE id = $id AND user_id = $user_id");
echo json_encode($result->fetch_assoc());
$conn->close();
?>