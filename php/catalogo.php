<?php
// Productos del catálogo público, con su oferta vigente (si tienen)
require "conexion.php";

// Primero los productos en oferta (como en el diseño) y luego por nombre.
// Un producto debe tener como máximo una oferta vigente a la vez.
$sql = "SELECT p.codigo, p.nombre, p.descripcion, p.precio, p.existencias, p.imagen,
               c.prefijo, c.nombre AS categoria, c.icono,
               o.porcentaje
        FROM productos p
        INNER JOIN categorias c ON c.id_categoria = p.id_categoria
        LEFT JOIN ofertas o ON o.codigo = p.codigo
              AND o.activa = 1
              AND o.fecha_inicio <= CURDATE()
              AND (o.fecha_fin IS NULL OR o.fecha_fin >= CURDATE())
        WHERE p.activo = 1
        ORDER BY o.porcentaje IS NULL, o.porcentaje DESC, p.nombre";
$resultado = mysqli_query($conexion, $sql);

$productos = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $precio = (float) $fila["precio"];
    $porcentaje = 0;
    $precioOferta = null;
    if ($fila["porcentaje"] != null) {
        $porcentaje = (int) $fila["porcentaje"];
        $precioOferta = round($precio * (100 - $porcentaje) / 100, 2);
    }

    $productos[] = array(
        "codigo" => $fila["codigo"],
        "nombre" => $fila["nombre"],
        "descripcion" => $fila["descripcion"],
        "prefijo" => $fila["prefijo"],
        "categoria" => $fila["categoria"],
        "icono" => $fila["icono"],
        "imagen" => $fila["imagen"],
        "precio" => $precio,
        "porcentaje" => $porcentaje,
        "precioOferta" => $precioOferta,
        "existencias" => (int) $fila["existencias"],
        "stockMinimo" => $STOCK_MINIMO
    );
}

responder(array("ok" => true, "productos" => $productos));
