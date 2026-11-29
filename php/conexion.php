<?php
// Conexión a la base de datos burromarket (MariaDB de XAMPP)
// Datos por defecto de XAMPP: usuario root sin contraseña.

$servidor   = "localhost";
$usuario    = "root";
$contrasena = "";
$base       = "burromarket";

// Existencias bajas: 5 piezas o menos (regla del documento)
$STOCK_MINIMO = 5;

// Los errores de mysqli se revisan a mano con if
mysqli_report(MYSQLI_REPORT_OFF);

$conexion = mysqli_connect($servidor, $usuario, $contrasena, $base);

if (!$conexion) {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array("ok" => false, "mensaje" => "No se pudo conectar a la base de datos."));
    exit;
}

// Acentos y ñ correctos
mysqli_set_charset($conexion, "utf8mb4");

// Envía la respuesta al JavaScript en formato JSON y termina
function responder($datos)
{
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($datos);
    exit;
}
