<?php
require "conexion.php";
require "sesion.php";

if (!isset($_SESSION["id_usuario"])) {
    responder(array("ok" => true, "sesion" => false));
}

// Se cuentan los productos con existencias bajas
$sql = "SELECT COUNT(*) AS bajas FROM productos
        WHERE activo = 1 AND existencias <= " . $STOCK_MINIMO;
$fila = mysqli_fetch_assoc(mysqli_query($conexion, $sql));

responder(array(
    "ok" => true,
    "sesion" => true,
    "nombre" => $_SESSION["nombre"],
    "idRol" => (int) $_SESSION["id_rol"],
    "bajas" => (int) $fila["bajas"]
));
