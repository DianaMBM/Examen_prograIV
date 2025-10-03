<?php
header('Content-Type: application/json; charset=utf-8'); // La respuesta siempre será JSON en UTF-8
require_once 'db.php'; // Conexión a la base de datos ($conn)

$accion = $_POST['accion'] ?? ''; // Se obtiene la acción enviada por POST

// Función para responder errores en formato JSON y terminar la ejecución
function fail($msg){ echo json_encode(["status"=>"error","mensaje"=>$msg]); exit; }

switch ($accion) {

  case 'listar':
    // Obtiene todos los clientes, alias 'id' para que coincida con el frontend
    $sql = "SELECT id_cliente AS id, nombre, apellido, celular, correo, direccion
            FROM clientes
            ORDER BY id_cliente DESC";
    $res = $conn->query($sql);
    if (!$res) fail($conn->error);

    $out = [];
    while ($row = $res->fetch_assoc()) { $out[] = $row; }
    echo json_encode($out); // Devuelve la lista en JSON
    break;

  case 'agregar':
    // Inserta un nuevo cliente usando sentencia preparada
    $stmt = $conn->prepare(
      "INSERT INTO clientes(nombre, apellido, celular, correo, direccion)
       VALUES (?, ?, ?, ?, ?)"
    );
    if (!$stmt) fail($conn->error);

    // Asigna los valores recibidos desde POST
    $stmt->bind_param("sssss",
      $_POST['nombre'], $_POST['apellido'], $_POST['celular'],
      $_POST['correo'], $_POST['direccion']
    );

    // Si se inserta correctamente, devuelve el id generado
    if ($stmt->execute()) {
      echo json_encode(["status"=>"ok","id"=>$conn->insert_id]);
    } else {
      fail($stmt->error);
    }
    break;

  case 'editar':
    // Actualiza un cliente por su id_cliente
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    if ($id <= 0) fail("ID inválido");

    $stmt = $conn->prepare(
      "UPDATE clientes
       SET nombre=?, apellido=?, celular=?, correo=?, direccion=?
       WHERE id_cliente=?"
    );
    if (!$stmt) fail($conn->error);

    $stmt->bind_param("sssssi",
      $_POST['nombre'], $_POST['apellido'], $_POST['celular'],
      $_POST['correo'], $_POST['direccion'], $id
    );

    // Devuelve cuántas filas fueron afectadas
    if ($stmt->execute()) {
      echo json_encode(["status"=>"ok","affected"=>$stmt->affected_rows]);
    } else {
      fail($stmt->error);
    }
    break;

  case 'eliminar':
    // Elimina un cliente por su ID
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    if ($id <= 0) fail("ID inválido");

    $stmt = $conn->prepare("DELETE FROM clientes WHERE id_cliente=?");
    if (!$stmt) fail($conn->error);

    $stmt->bind_param("i", $id);
    if ($stmt->execute()) {
      echo json_encode(["status"=>"ok"]);
    } else {
      fail($stmt->error);
    }
    break;

  default:
    fail("Acción no válida"); // Si la acción no existe
}
