<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php'; // Conexión con la base de datos (mysqli)

$accion = $_POST['accion'] ?? ''; // Acción recibida desde el frontend

// Funciones auxiliares para simplificar respuestas
function out($arr){ echo json_encode($arr); exit; }               // Devuelve JSON y corta ejecución
function fail($msg){ out(["status"=>"error","mensaje"=>$msg]); } // Devuelve error en JSON y corta

switch ($accion) {
  // ================== LISTAR ==================
  case 'listar':
    // Consulta todos los servicios
    $sql = "SELECT id_servicio AS id, titulo, precio, descripcion 
            FROM servicios 
            ORDER BY id_servicio DESC";
    $res = $conn->query($sql);
    if (!$res) fail($conn->error); // Error SQL

    $out = [];
    while ($row = $res->fetch_assoc()) { $out[] = $row; } // Convierte resultado en array
    out($out); // Devuelve el array en JSON


  // ================== AGREGAR ==================
  case 'agregar':
    // Limpieza y validación básica
    $titulo = trim($_POST['titulo'] ?? '');
    $precio = isset($_POST['precio']) ? floatval($_POST['precio']) : 0.0;
    $descripcion = trim($_POST['descripcion'] ?? '');

    // Inserción segura con prepared statements
    $stmt = $conn->prepare("INSERT INTO servicios(titulo, precio, descripcion) VALUES (?, ?, ?)");
    if (!$stmt) fail($conn->error);

    $stmt->bind_param("sds", $titulo, $precio, $descripcion); // s=string, d=double
    if ($stmt->execute()) out(["status"=>"ok","id"=>$conn->insert_id]); // Devuelve el nuevo ID
    fail($stmt->error); // Si falla, devuelve error


  // ================== EDITAR ==================
  case 'editar':
    $id = intval($_POST['id'] ?? 0);
    if ($id <= 0) fail("ID inválido");

    $titulo = trim($_POST['titulo'] ?? '');
    $precio = isset($_POST['precio']) ? floatval($_POST['precio']) : 0.0;
    $descripcion = trim($_POST['descripcion'] ?? '');

    $stmt = $conn->prepare("UPDATE servicios 
                            SET titulo=?, precio=?, descripcion=? 
                            WHERE id_servicio=?");
    if (!$stmt) fail($conn->error);

    $stmt->bind_param("sdsi", $titulo, $precio, $descripcion, $id);
    if ($stmt->execute()) out(["status"=>"ok","affected"=>$stmt->affected_rows]); 
    // affected_rows indica cuántos registros realmente se modificaron

    fail($stmt->error);


  // ================== ELIMINAR ==================
  case 'eliminar':
    $id = intval($_POST['id'] ?? 0);
    if ($id <= 0) fail("ID inválido");

    $stmt = $conn->prepare("DELETE FROM servicios WHERE id_servicio=?");
    if (!$stmt) fail($conn->error);

    $stmt->bind_param("i", $id);
    if ($stmt->execute()) out(["status"=>"ok"]); // Confirma eliminación
    fail($stmt->error);


  // ================== DEFAULT ==================
  default:
    fail("Acción no válida"); // Si la acción no coincide
}












































