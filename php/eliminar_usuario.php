<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

$id = $_POST["id"];

if ($id == $_SESSION["id_usuario"]) {
    responder(array("ok" => false, "mensaje" => "No puedes eliminar tu propia cuenta."));
}

// Se elimina el usuario (baja lógica)
$sql = "UPDATE usuarios SET activo = 0 WHERE id_usuario = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "i", $id);
mysqli_stmt_execute($consulta);

responder(array("ok" => true));
