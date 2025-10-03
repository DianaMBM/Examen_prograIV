<?php
header("Content-Type: application/json; charset=UTF-8"); // Todas las respuestas serán JSON en UTF-8
include __DIR__ . "/db.php"; // Conexión a la base de datos ($conn)

$accion = $_POST['accion'] ?? ''; // Se obtiene la acción solicitada (listar, agregar, eliminar)

switch ($accion) {

    // ================== LISTAR ÓRDENES ==================
    case "listar":
        // Se seleccionan los pedidos junto con el cliente
        $sql = "SELECT p.id_pedido AS id, c.nombre, c.apellido, p.fecha, p.tipo_venta, p.monto_total
                FROM pedidos p
                JOIN clientes c ON p.id_cliente = c.id_cliente
                ORDER BY p.id_pedido DESC";
        $res = $conn->query($sql);

        if (!$res) {
            echo json_encode(["status" => "error", "mensaje" => "Error listar: " . $conn->error]);
            exit;
        }

        // Construcción del array de salida
        $ordenes = [];
        while ($row = $res->fetch_assoc()) {
            $ordenes[] = [
                "id" => $row["id"],
                "cliente" => $row["nombre"] . " " . $row["apellido"],
                "fecha" => $row["fecha"],
                "tipo_venta" => $row["tipo_venta"],
                "monto_total" => $row["monto_total"]
            ];
        }
        echo json_encode($ordenes); // Devuelve la lista de órdenes
        break;


    // ================== AGREGAR ORDEN ==================
    case "agregar":
        // Datos recibidos
        $id_cliente = $_POST['id_cliente'] ?? null;
        $tipo_venta = $_POST['tipo_venta'] ?? '';
        $total = $_POST['total'] ?? 0;
        $items = json_decode($_POST['items'] ?? '[]', true); // Detalle del pedido en JSON

        // Validación mínima
        if (!$id_cliente || empty($items)) {
            echo json_encode(["status" => "error", "mensaje" => "Faltan datos"]);
            exit;
        }

        // Inserta en tabla pedidos
        $stmt = $conn->prepare("INSERT INTO pedidos (id_cliente, tipo_venta, monto_total, fecha) VALUES (?, ?, ?, NOW())");
        $stmt->bind_param("isd", $id_cliente, $tipo_venta, $total);

        if (!$stmt->execute()) {
            echo json_encode(["status" => "error", "mensaje" => "Error en pedidos: " . $stmt->error]);
            exit;
        }

        $id_pedido = $stmt->insert_id; // Obtiene el ID del pedido recién creado

        // Inserta cada item en detalle_pedido
        foreach ($items as $it) {
            $id_producto = null;
            $id_servicio = null;

            // Se valida si es producto o servicio
            if ($it["tipo"] === "producto") {
                $id_producto = intval($it["id"]);
            } elseif ($it["tipo"] === "servicio") {
                $id_servicio = intval($it["id"]);
            }

            $cantidad = intval($it["cantidad"]);
            $subtotal = floatval($it["subtotal"]);

            $stmt2 = $conn->prepare("INSERT INTO detalle_pedido (id_pedido, id_producto, id_servicio, cantidad, subtotal) 
                                     VALUES (?, ?, ?, ?, ?)");
            if (!$stmt2) {
                echo json_encode(["status" => "error", "mensaje" => "Error preparar detalle: " . $conn->error]);
                exit;
            }
            $stmt2->bind_param("iiidi", $id_pedido, $id_producto, $id_servicio, $cantidad, $subtotal);

            if (!$stmt2->execute()) {
                echo json_encode(["status" => "error", "mensaje" => "Error insertar detalle: " . $stmt2->error]);
                exit;
            }
        }

        echo json_encode(["status" => "ok"]); // Éxito al agregar
        break;


    // ================== ELIMINAR ORDEN ==================
    case "eliminar":
        $id = $_POST['id'] ?? 0;
        if (!$id) {
            echo json_encode(["status" => "error", "mensaje" => "ID inválido"]);
            exit;
        }

        // Primero elimina los detalles asociados
        $stmt1 = $conn->prepare("DELETE FROM detalle_pedido WHERE id_pedido=?");
        $stmt1->bind_param("i", $id);
        $stmt1->execute();

        // Luego elimina el pedido principal
        $stmt2 = $conn->prepare("DELETE FROM pedidos WHERE id_pedido=?");
        $stmt2->bind_param("i", $id);
        if ($stmt2->execute()) {
            echo json_encode(["status" => "ok"]);
        } else {
            echo json_encode(["status" => "error", "mensaje" => $stmt2->error]);
        }
        break;

    // ================== DEFAULT ==================
    default:
        echo json_encode(["status" => "error", "mensaje" => "Acción no válida"]);
        break;
}

$conn->close(); // Cierra la conexión al finalizar
?>
