<?php
require "conexion.php";
require "sesion.php";
requiereAdministrador();

// Se obtienen los usuarios activos
$sql = "SELECT u.id_usuario, u.nombre, u.correo, u.id_rol, r.nombre AS rol, u.ultimo_acceso
        FROM usuarios u
        INNER JOIN roles r ON r.id_rol = u.id_rol
        WHERE u.activo = 1
        ORDER BY u.id_rol, u.nombre";
$resultado = mysqli_query($conexion, $sql);

$usuarios = array();
while ($fila = mysqli_fetch_assoc($resultado)) {
    $usuarios[] = array(
        "id" => (int) $fila["id_usuario"],
        "nombre" => $fila["nombre"],
        "correo" => $fila["correo"],
        "idRol" => (int) $fila["id_rol"],
        "rol" => $fila["rol"],
        "ultimoAcceso" => $fila["ultimo_acceso"]
    );
}

responder(array("ok" => true, "usuarios" => $usuarios, "miId" => (int) $_SESSION["id_usuario"]));
