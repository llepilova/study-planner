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

$class_name = isset($_POST['class_name']) ? trim($_POST['class_name']) : '';
$teacher = isset($_POST['teacher']) ? trim($_POST['teacher']) : '';
$day_of_week = isset($_POST['day_of_week']) ? $_POST['day_of_week'] : '';
$start_time = isset($_POST['start_time']) ? $_POST['start_time'] : '';
$end_time = isset($_POST['end_time']) ? $_POST['end_time'] : '';
$room = isset($_POST['room']) ? trim($_POST['room']) : '';

if (empty($class_name) || empty($day_of_week) || empty($start_time) || empty($end_time)) {
    echo json_encode(['error' => 'missing fields']);
    exit;
}

$class_name = mysqli_real_escape_string($conn, $class_name);
$teacher = mysqli_real_escape_string($conn, $teacher);
$room = mysqli_real_escape_string($conn, $room);

$sql = "INSERT INTO schedule (user_id, class_name, teacher, day_of_week, start_time, end_time, room) 
        VALUES ($user_id, '$class_name', '$teacher', '$day_of_week', '$start_time', '$end_time', '$room')";

if ($conn->query($sql)) {
    echo json_encode(['success' => true, 'id' => $conn->insert_id]);
} else {
    echo json_encode(['error' => $conn->error]);
}

$conn->close();
?>