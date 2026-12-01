<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

$codigo = $_POST["codigo"];

// Se elimina el producto (baja lógica)
$sql = "UPDATE productos SET activo = 0 WHERE codigo = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $codigo);
mysqli_stmt_execute($consulta);

responder(array("ok" => true));
