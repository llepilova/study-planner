<?php
session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) exit;

$user_id = $_SESSION['user_id'];
$id = intval($_POST['id']);

$sql = "DELETE FROM notes WHERE id=$id AND user_id=$user_id";
echo $conn->query($sql) ? "success" : "error";
$conn->close();
?>