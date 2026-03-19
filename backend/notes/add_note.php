<?php
session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) exit;

$user_id = $_SESSION['user_id'];
$title = mysqli_real_escape_string($conn, $_POST['title']);
$content = mysqli_real_escape_string($conn, $_POST['content']);

$sql = "INSERT INTO notes (user_id, title, content, created_at) 
        VALUES ('$user_id', '$title', '$content', NOW())";

echo $conn->query($sql) ? "success" : "error";
$conn->close();
?>