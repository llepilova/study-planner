<?php
error_reporting(0);
ini_set('display_errors', 0);
header('Content-Type: application/json');

session_start();
include("../config/database.php");

$response = []; 

if (!isset($_SESSION['user_id'])) {
    echo json_encode($response);
    exit;
}

$user_id = $_SESSION['user_id'];
$day = isset($_GET['day']) ? $_GET['day'] : '';

$sql = "SELECT * FROM schedule WHERE user_id = $user_id";
if ($day && $day != 'all') {
    $sql .= " AND day_of_week = '$day'";
}
$sql .= " ORDER BY 
    FIELD(day_of_week, 'monday','tuesday','wednesday','thursday','friday','saturday','sunday'), 
    start_time";

$result = $conn->query($sql);

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $response[] = $row;
    }
}

echo json_encode($response);
$conn->close();
?>