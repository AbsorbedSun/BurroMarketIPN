<?php
require "conexion.php";

// Se cuentan los productos
$sql = "SELECT COUNT(*) AS total FROM productos WHERE activo = 1";
$fila = mysqli_fetch_assoc(mysqli_query($conexion, $sql));
$totalProductos = (int) $fila["total"];

// Se cuentan las categorías
$sql = "SELECT COUNT(*) AS total FROM categorias";
$fila = mysqli_fetch_assoc(mysqli_query($conexion, $sql));
$totalCategorias = (int) $fila["total"];

// Se obtienen las ofertas vigentes
$sql = "SELECT p.codigo, p.nombre, p.descripcion, p.precio, p.imagen, o.porcentaje
        FROM ofertas o
        INNER JOIN productos p ON p.codigo = o.codigo
        WHERE p.activo = 1
          AND o.activa = 1
          AND o.fecha_inicio <= CURDATE()
          AND (o.fecha_fin IS NULL OR o.fecha_fin >= CURDATE())
        ORDER BY o.id_oferta";
$resultado = mysqli_query($conexion, $sql);

// Banner de img/ofertas si existe; si no, la imagen del producto
function imagenOferta($codigo, $imagenProducto)
{
    $extensiones = array("png", "jpg", "jpeg", "webp");
    for ($i = 0; $i < count($extensiones); $i++) {
        $ruta = "img/ofertas/" . $codigo . "." . $extensiones[$i];
        if (file_exists(__DIR__ . "/../" . $ruta)) {
            return $ruta;
        }
    }
    return $imagenProducto;
}

$ofertas = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $precio = (float) $fila["precio"];
    $porcentaje = (int) $fila["porcentaje"];
    $ofertas[] = array(
        "codigo" => $fila["codigo"],
        "nombre" => $fila["nombre"],
        "descripcion" => $fila["descripcion"],
        "imagen" => imagenOferta($fila["codigo"], $fila["imagen"]),
        "precio" => $precio,
        "porcentaje" => $porcentaje,
        "precioOferta" => round($precio * (100 - $porcentaje) / 100, 2)
    );
}

responder(array(
    "ok" => true,
    "totalProductos" => $totalProductos,
    "totalCategorias" => $totalCategorias,
    "totalOfertas" => count($ofertas),
    "ofertas" => $ofertas
));
