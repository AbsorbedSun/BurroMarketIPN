<?php
// Productos por agotarse: existencias menores o iguales a $STOCK_MINIMO (conexion.php)
require "conexion.php";
require "sesion.php";
requiereSesion();

$sql = "SELECT p.codigo, p.nombre, p.existencias,
               c.nombre AS categoria
        FROM productos p
        INNER JOIN categorias c ON c.id_categoria = p.id_categoria
        WHERE p.activo = 1 AND p.existencias <= " . $STOCK_MINIMO . "
        ORDER BY p.existencias, p.nombre";
$resultado = mysqli_query($conexion, $sql);

$productos = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $productos[] = array(
        "codigo" => $fila["codigo"],
        "nombre" => $fila["nombre"],
        "categoria" => $fila["categoria"],
        "existencias" => (int) $fila["existencias"],
        "stockMinimo" => $STOCK_MINIMO
    );
}

responder(array("ok" => true, "productos" => $productos));
