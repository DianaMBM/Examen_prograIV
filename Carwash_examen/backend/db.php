<?php
$host = "localhost";   // Servidor
$user = "root";        // Usuario de MySQL
$pass = "Zaynmalik1";            // Contraseña
$db   = "carwash";     // Nombre de la BD creada en MariaDB/MySQL

$conn = new mysqli($host, $user, $pass, $db);

// Verificar conexión
if ($conn->connect_error) {
    die("Error en la conexión: " . $conn->connect_error);
}

$conn->set_charset("utf8"); // Para soportar tildes y ñ
?>
