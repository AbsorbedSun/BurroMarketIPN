<?php
$servidor   = "localhost";
$usuario    = "root";
$contrasena = "";
$base       = "burromarket";

$STOCK_MINIMO = 5; // existencias bajas: 5 piezas o menos

mysqli_report(MYSQLI_REPORT_OFF);

$conexion = mysqli_connect($servidor, $usuario, $contrasena, $base);

if (!$conexion) {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array("ok" => false, "mensaje" => "No se pudo conectar a la base de datos."));
    exit;
}

mysqli_set_charset($conexion, "utf8mb4");

function responder($datos)
{
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($datos);
    exit;
}
