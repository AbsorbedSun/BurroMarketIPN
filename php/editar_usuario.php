<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

$id     = $_POST["id"];
$nombre = $_POST["nombre"];
$correo = $_POST["correo"];
$idRol  = $_POST["rol"];
$clave  = $_POST["clave"];

// Se actualiza el usuario
$sql = "UPDATE usuarios SET nombre = ?, correo = ?, id_rol = ? WHERE id_usuario = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "ssii", $nombre, $correo, $idRol, $id);

if (!mysqli_stmt_execute($consulta)) {
    if (mysqli_errno($conexion) == 1062) {
        responder(array("ok" => false, "mensaje" => "Ese correo ya lo usa otro usuario."));
    }
    responder(array("ok" => false, "mensaje" => "No se pudieron guardar los cambios."));
}

// La contraseña solo cambia si se escribió una nueva
if ($clave != "") {
    $clave = password_hash($clave, PASSWORD_DEFAULT);
    // Se cambia la contraseña
    $sql = "UPDATE usuarios SET contrasena = ? WHERE id_usuario = ?";
    $consulta = mysqli_prepare($conexion, $sql);
    mysqli_stmt_bind_param($consulta, "si", $clave, $id);
    mysqli_stmt_execute($consulta);
}

responder(array("ok" => true));
