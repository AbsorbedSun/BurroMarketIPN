<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

$codigo      = $_POST["codigo"];
$nombre      = $_POST["nombre"];
$precio      = $_POST["precio"];
$existencias = $_POST["existencias"];
$descripcion = $_POST["descripcion"];

// Se obtienen las existencias actuales
$sql = "SELECT existencias FROM productos WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $codigo);
mysqli_stmt_execute($consulta);
$producto = mysqli_fetch_assoc(mysqli_stmt_get_result($consulta));

// Se actualiza el producto
$sql = "UPDATE productos SET nombre = ?, precio = ?, existencias = ?, descripcion = ? WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "sdiss", $nombre, $precio, $existencias, $descripcion, $codigo);
if (!mysqli_stmt_execute($consulta)) {
    responder(array("ok" => false, "mensaje" => "No se pudieron guardar los cambios."));
}

// Ajuste en la bitácora si cambiaron las existencias
if ($existencias != $producto["existencias"]) {
    $diferencia = $existencias - $producto["existencias"];
    // Se registra el ajuste en la bitácora
    $sql = "INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo)
            VALUES (?, ?, 'ajuste', ?, ?, 'Edición desde el inventario')";
    $consulta = mysqli_prepare($conexion, $sql);
    mysqli_stmt_bind_param($consulta, "siii", $codigo, $_SESSION["id_usuario"], $diferencia, $existencias);
    mysqli_stmt_execute($consulta);
}

responder(array("ok" => true));
