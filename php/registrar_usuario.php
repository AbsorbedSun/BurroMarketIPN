<?php
require "conexion.php";
require "sesion.php";

$nombre = $_POST["nombre"];
$correo = $_POST["correo"];
$clave  = password_hash($_POST["clave"], PASSWORD_DEFAULT);

$idRol = 3; // Cliente; solo el administrador elige otro rol
if (isset($_SESSION["id_rol"]) && $_SESSION["id_rol"] == 1) {
    $idRol = $_POST["rol"];
}

// Se añade el usuario
$sql = "INSERT INTO usuarios (id_rol, nombre, correo, contrasena) VALUES (?, ?, ?, ?)";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "isss", $idRol, $nombre, $correo, $clave);

if (!mysqli_stmt_execute($consulta)) {
    if (mysqli_errno($conexion) == 1062) { // correo repetido
        responder(array("ok" => false, "mensaje" => "Ese correo ya está registrado."));
    }
    responder(array("ok" => false, "mensaje" => "No se pudo registrar el usuario."));
}

responder(array("ok" => true));
