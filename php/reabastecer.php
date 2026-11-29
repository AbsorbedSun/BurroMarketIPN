<?php
// Reabastecer: suma piezas a un producto y lo registra en la bitácora.
// La cantidad ya llega validada por js/existencias-bajas.js
require "conexion.php";
require "sesion.php";
requiereSesion();

$codigo   = $_POST["codigo"];
$cantidad = $_POST["cantidad"];

$sql = "UPDATE productos SET existencias = existencias + ? WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "is", $cantidad, $codigo);
if (!mysqli_stmt_execute($consulta)) {
    responder(array("ok" => false, "mensaje" => "No se pudieron guardar las existencias (máximo 10,000 piezas)."));
}

// Nombre y existencias nuevas del producto
$sql = "SELECT nombre, existencias FROM productos WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $codigo);
mysqli_stmt_execute($consulta);
$producto = mysqli_fetch_assoc(mysqli_stmt_get_result($consulta));

// Bitácora
$sql = "INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo)
        VALUES (?, ?, 'entrada', ?, ?, 'Reabastecimiento')";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "siii", $codigo, $_SESSION["id_usuario"], $cantidad, $producto["existencias"]);
mysqli_stmt_execute($consulta);

responder(array(
    "ok" => true,
    "mensaje" => "¡Reabastecimiento exitoso! Se agregaron " . $cantidad . " piezas a " . $producto["nombre"] . "."
));
