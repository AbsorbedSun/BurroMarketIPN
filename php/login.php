<?php
// Inicio de sesión: busca el correo en la tabla usuarios y revisa la contraseña.
// El formato del correo y la contraseña ya los valida js/login.js
require "conexion.php";
require "sesion.php";

$correo = $_POST["correo"];
$clave  = $_POST["clave"];

$sql = "SELECT id_usuario, nombre, contrasena FROM usuarios WHERE correo = ? AND activo = 1";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "s", $correo);
mysqli_stmt_execute($consulta);
$usuario = mysqli_fetch_assoc(mysqli_stmt_get_result($consulta));

// La contraseña está guardada con password_hash(), por eso se compara con password_verify()
if (!$usuario || !password_verify($clave, $usuario["contrasena"])) {
    responder(array("ok" => false, "mensaje" => "Correo o contraseña incorrectos."));
}

// Datos correctos: se guarda la sesión
$_SESSION["id_usuario"] = $usuario["id_usuario"];
$_SESSION["nombre"]     = $usuario["nombre"];

// Fecha del último acceso
$sql = "UPDATE usuarios SET ultimo_acceso = NOW() WHERE id_usuario = ?";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "i", $usuario["id_usuario"]);
mysqli_stmt_execute($consulta);

responder(array("ok" => true));
