<?php
error_reporting(0);
ini_set('display_errors', 0);
header('Content-Type: application/json');

session_start();
include("../config/database.php");

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$id = isset($_POST['id']) ? intval($_POST['id']) : 0;

if (!$id) {
    echo json_encode(['error' => 'no id']);
    exit;
}

$class_name = mysqli_real_escape_string($conn, $_POST['class_name']);
$teacher = mysqli_real_escape_string($conn, $_POST['teacher']);
$day_of_week = $_POST['day_of_week'];
$start_time = $_POST['start_time'];
$end_time = $_POST['end_time'];
$room = mysqli_real_escape_string($conn, $_POST['room']);

$sql = "UPDATE schedule SET 
        class_name='$class_name', 
        teacher='$teacher', 
        day_of_week='$day_of_week',
        start_time='$start_time', 
        end_time='$end_time', 
        room='$room' 
        WHERE id=$id AND user_id=$user_id";

if ($conn->query($sql)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['error' => $conn->error]);
}

$conn->close();
?>