<?php
require "conexion.php";
require "sesion.php";

$correo = $_POST["correo"];
$clave  = $_POST["clave"];

// Se busca el usuario por su correo
$sql = "SELECT id_usuario, id_rol, nombre, contrasena FROM usuarios WHERE correo = ? AND activo = 1";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $correo);
mysqli_stmt_execute($consulta);
$usuario = mysqli_fetch_assoc(mysqli_stmt_get_result($consulta));

if (!$usuario || !password_verify($clave, $usuario["contrasena"])) {
    responder(array("ok" => false, "mensaje" => "Correo o contraseña incorrectos."));
}

$_SESSION["id_usuario"] = $usuario["id_usuario"];
$_SESSION["id_rol"]     = $usuario["id_rol"];
$_SESSION["nombre"]     = $usuario["nombre"];

// Se guarda la fecha del último acceso
$sql = "UPDATE usuarios SET ultimo_acceso = NOW() WHERE id_usuario = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "i", $usuario["id_usuario"]);
mysqli_stmt_execute($consulta);

responder(array("ok" => true, "idRol" => (int) $usuario["id_rol"]));
