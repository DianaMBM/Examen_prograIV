<?php
include 'db.php'; // Conexión a la base de datos
header("Content-Type: application/json; charset=UTF-8"); // La salida siempre será JSON


// AUTOCOMPLETADO CLIENTES

if (isset($_GET['buscarCliente'])) {
    // Se obtiene el texto de búsqueda y se limpia para evitar inyecciones
    $texto = $conn->real_escape_string($_GET['buscarCliente']);
    
    // Consulta de clientes por nombre, apellido o correo (máx. 10 resultados)
    $sql = "SELECT id_cliente AS id, nombre, apellido, correo 
            FROM clientes 
            WHERE nombre LIKE '%$texto%' 
               OR apellido LIKE '%$texto%' 
               OR correo LIKE '%$texto%'
            ORDER BY nombre ASC
            LIMIT 10";
    $result = $conn->query($sql);

    // Se arma el array de resultados
    $clientes = [];
    while ($row = $result->fetch_assoc()) {
        $clientes[] = $row;
    }
    echo json_encode($clientes); // Devuelve coincidencias de autocompletado
    exit; // Termina aquí si era búsqueda de cliente
}


// CONSULTA DE REPORTES

$cliente     = $_POST['cliente']     ?? '';   // Nombre o correo del cliente
$fechaInicio = $_POST['fechaInicio'] ?? '';   // Filtro desde
$fechaFin    = $_POST['fechaFin']    ?? '';   // Filtro hasta
$tipoVenta   = $_POST['tipo_venta']  ?? '';   // Local o domicilio

// Consulta base de pedidos + clientes
$sql = "SELECT p.id_pedido AS id_orden, 
               CONCAT(c.nombre, ' ', c.apellido) AS cliente,
               p.tipo_venta, 
               DATE_FORMAT(p.fecha, '%Y-%m-%d %H:%i') AS fecha, 
               p.monto_total
        FROM pedidos p
        INNER JOIN clientes c ON p.id_cliente = c.id_cliente
        WHERE 1=1"; // Se pone "1=1" para facilitar añadir filtros dinámicamente


// FILTROS


// --- Filtro por cliente (soporta buscar "Juan", "Pérez" o "Juan Pérez") ---
if (!empty($cliente)) {
    $cliente = $conn->real_escape_string($cliente);
    $trozos = preg_split('/\s+/', $cliente, -1, PREG_SPLIT_NO_EMPTY);

    // Cada palabra ingresada debe coincidir con nombre, apellido o correo
    foreach ($trozos as $t) {
        $t = $conn->real_escape_string($t);
        $sql .= " AND (c.nombre LIKE '%$t%' OR c.apellido LIKE '%$t%' OR c.correo LIKE '%$t%')";
    }
}

// --- Filtro por rango de fechas ---
if (!empty($fechaInicio)) {
    $sql .= " AND DATE(p.fecha) >= '$fechaInicio'";
}
if (!empty($fechaFin)) {
    $sql .= " AND DATE(p.fecha) <= '$fechaFin'";
}

// --- Filtro por tipo de venta (ej. domicilio o local) ---
if (!empty($tipoVenta)) {
    $sql .= " AND p.tipo_venta = '$tipoVenta'";
}

// Ordenar resultados por fecha descendente (más recientes primero)
$sql .= " ORDER BY p.fecha DESC";


// EJECUCIÓN Y RESPUESTA

$result = $conn->query($sql);
$reportes = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $reportes[] = $row; // Se agregan los reportes al array
    }
}
echo json_encode($reportes); // Respuesta final en JSON
