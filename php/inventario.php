<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

// Se obtienen los productos del inventario
$sql = "SELECT p.codigo, p.nombre, p.precio, p.existencias, p.descripcion,
               c.prefijo, c.nombre AS categoria
        FROM productos p
        INNER JOIN categorias c ON c.id_categoria = p.id_categoria
        WHERE p.activo = 1
        ORDER BY p.codigo";
$resultado = mysqli_query($conexion, $sql);

$productos = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $productos[] = array(
        "codigo" => $fila["codigo"],
        "nombre" => $fila["nombre"],
        "prefijo" => $fila["prefijo"],
        "categoria" => $fila["categoria"],
        "precio" => (float) $fila["precio"],
        "existencias" => (int) $fila["existencias"],
        "descripcion" => $fila["descripcion"],
        "stockMinimo" => $STOCK_MINIMO
    );
}

responder(array("ok" => true, "productos" => $productos));
