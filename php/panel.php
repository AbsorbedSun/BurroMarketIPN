<?php
// Datos del panel (dashboard): indicadores, existencias bajas y últimos registros
require "conexion.php";
require "sesion.php";
requiereSesion();

// Indicadores
$sql = "SELECT COUNT(*) AS total,
               SUM(precio * existencias) AS valor,
               SUM(existencias <= " . $STOCK_MINIMO . ") AS bajas
        FROM productos
        WHERE activo = 1";
$fila = mysqli_fetch_assoc(mysqli_query($conexion, $sql));
$totalProductos = (int) $fila["total"];
$valorInventario = (float) $fila["valor"];
$totalBajas = (int) $fila["bajas"];

// Productos con existencias bajas, de menor a mayor existencia
$sql = "SELECT codigo, nombre, existencias
        FROM productos
        WHERE activo = 1 AND existencias <= " . $STOCK_MINIMO . "
        ORDER BY existencias, nombre";
$resultado = mysqli_query($conexion, $sql);
$bajas = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $bajas[] = array(
        "codigo" => $fila["codigo"],
        "nombre" => $fila["nombre"],
        "existencias" => (int) $fila["existencias"]
    );
}

// Últimos cinco productos registrados
$sql = "SELECT p.nombre, c.nombre AS categoria, p.precio, p.existencias
        FROM productos p
        INNER JOIN categorias c ON c.id_categoria = p.id_categoria
        WHERE p.activo = 1
        ORDER BY p.fecha_registro DESC, p.codigo DESC
        LIMIT 5";
$resultado = mysqli_query($conexion, $sql);
$ultimos = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $ultimos[] = array(
        "nombre" => $fila["nombre"],
        "categoria" => $fila["categoria"],
        "precio" => (float) $fila["precio"],
        "existencias" => (int) $fila["existencias"]
    );
}

responder(array(
    "ok" => true,
    "totalProductos" => $totalProductos,
    "valorInventario" => $valorInventario,
    "totalBajas" => $totalBajas,
    "bajas" => $bajas,
    "ultimos" => $ultimos
));
