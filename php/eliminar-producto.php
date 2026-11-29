<?php
// Eliminar un producto: se marca como inactivo (activo = 0) para no perder su historial
require "conexion.php";
require "sesion.php";
requiereSesion();

$codigo = $_POST["codigo"];

$sql = "UPDATE productos SET activo = 0 WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $codigo);
mysqli_stmt_execute($consulta);

responder(array("ok" => true));
