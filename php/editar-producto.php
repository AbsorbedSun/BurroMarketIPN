<?php
// Editar nombre, precio y existencias de un producto.
// Los datos ya llegan validados por js/inventario.js
require "conexion.php";
require "sesion.php";
requiereSesion();

$codigo      = $_POST["codigo"];
$nombre      = $_POST["nombre"];
$precio      = $_POST["precio"];
$existencias = $_POST["existencias"];

// Existencias que tenía antes (para saber si hay que registrar un ajuste)
$sql = "SELECT existencias FROM productos WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $codigo);
mysqli_stmt_execute($consulta);
$producto = mysqli_fetch_assoc(mysqli_stmt_get_result($consulta));

$sql = "UPDATE productos SET nombre = ?, precio = ?, existencias = ? WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "sdis", $nombre, $precio, $existencias, $codigo);
if (!mysqli_stmt_execute($consulta)) {
    responder(array("ok" => false, "mensaje" => "No se pudieron guardar los cambios."));
}

// Si cambiaron las existencias, se registra un ajuste en la bitácora
if ($existencias != $producto["existencias"]) {
    $diferencia = $existencias - $producto["existencias"];
    $sql = "INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo)
            VALUES (?, ?, 'ajuste', ?, ?, 'Edición desde el inventario')";
    $consulta = mysqli_prepare($conexion, $sql);
    mysqli_stmt_bind_param($consulta, "siii", $codigo, $_SESSION["id_usuario"], $diferencia, $existencias);
    mysqli_stmt_execute($consulta);
}

responder(array("ok" => true));
