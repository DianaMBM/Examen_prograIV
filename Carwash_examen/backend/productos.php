<?php
header("Content-Type: application/json; charset=UTF-8"); // Todas las respuestas serán en JSON con UTF-8
include __DIR__ . "/db.php"; // Conexión a la base de datos

$accion = $_POST['accion'] ?? ''; // Acción recibida desde el frontend (listar, agregar, editar, eliminar)

switch ($accion) {

    // ==================== LISTAR ====================
    case "listar":
        // Obtiene todos los productos ordenados por ID descendente
        $result = $conn->query("SELECT id_producto AS id, nombre, precio, descripcion FROM productos ORDER BY id_producto DESC");
        $productos = [];
        while ($row = $result->fetch_assoc()) {
            $productos[] = $row; // Se van agregando al array
        }
        echo json_encode($productos); // Devuelve la lista como JSON
        break;

    // ==================== AGREGAR ====================
    case "agregar":
        // Datos recibidos del formulario
        $nombre = $_POST['nombre'] ?? '';
        $precio = $_POST['precio'] ?? '';
        $descripcion = $_POST['descripcion'] ?? '';

        // Inserta el nuevo producto usando sentencia preparada
        $stmt = $conn->prepare("INSERT INTO productos (nombre, precio, descripcion) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $nombre, $precio, $descripcion); // "sss" = los tres valores son strings

        if ($stmt->execute()) {
            echo json_encode(["status" => "ok"]); // Éxito
        } else {
            echo json_encode(["status" => "error", "mensaje" => $stmt->error]); // Error en SQL
        }
        $stmt->close();
        break;

    // ==================== EDITAR ====================
    case "editar":
        // Datos del producto a actualizar
        $id = $_POST['id'] ?? 0;
        $nombre = $_POST['nombre'] ?? '';
        $precio = $_POST['precio'] ?? '';
        $descripcion = $_POST['descripcion'] ?? '';

        // Actualiza los campos del producto por su ID
        $stmt = $conn->prepare("UPDATE productos SET nombre=?, precio=?, descripcion=? WHERE id_producto=?");
        $stmt->bind_param("sssi", $nombre, $precio, $descripcion, $id);

        if ($stmt->execute()) {
            echo json_encode(["status" => "ok"]);
        } else {
            echo json_encode(["status" => "error", "mensaje" => $stmt->error]);
        }
        $stmt->close();
        break;

    // ==================== ELIMINAR ====================
    case "eliminar":
        $id = $_POST['id'] ?? 0;

        // Borra el producto por ID
        $stmt = $conn->prepare("DELETE FROM productos WHERE id_producto=?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(["status" => "ok"]);
        } else {
            echo json_encode(["status" => "error", "mensaje" => $stmt->error]);
        }
        $stmt->close();
        break;

    // ==================== ACCIÓN INVÁLIDA ====================
    default:
        // Si no coincide con ninguna acción válida
        echo json_encode(["status" => "error", "mensaje" => "Acción no válida"]);
        break;
}

$conn->close(); // Cierra la conexión al final
?>
