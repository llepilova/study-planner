<?php
session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) exit;

$user_id = $_SESSION['user_id'];
$id = intval($_POST['id']);
$title = mysqli_real_escape_string($conn, $_POST['title']);
$content = mysqli_real_escape_string($conn, $_POST['content']);

$sql = "UPDATE notes SET title='$title', content='$content' WHERE id=$id AND user_id=$user_id";
echo $conn->query($sql) ? "success" : "error";
$conn->close();
?>