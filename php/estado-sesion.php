<?php
// Indica si hay una sesión iniciada.
// Lo usan las páginas de administración (sesion.js), el login y el menú público.
require "conexion.php";
require "sesion.php";

if (!isset($_SESSION["id_usuario"])) {
    responder(array("ok" => true, "sesion" => false));
}

// Número de productos con existencias bajas (insignia de la barra lateral)
$sql = "SELECT COUNT(*) AS bajas FROM productos
        WHERE activo = 1 AND existencias <= " . $STOCK_MINIMO;
$fila = mysqli_fetch_assoc(mysqli_query($conexion, $sql));

responder(array(
    "ok" => true,
    "sesion" => true,
    "nombre" => $_SESSION["nombre"],
    "bajas" => (int) $fila["bajas"]
));
