<?php
// Registrar un producto nuevo.
// Los datos ya llegan validados por js/validar-producto.js
require "conexion.php";
require "sesion.php";
requiereSesion();

$prefijo     = $_POST["categoria"];
$codigo      = strtoupper($_POST["codigo"]);
$nombre      = $_POST["nombre"];
$precio      = $_POST["precio"];
$existencias = $_POST["existencias"];
$descripcion = $_POST["descripcion"];

// Guardar la imagen en la carpeta img/productos con el código como nombre
$extension  = strtolower(pathinfo($_FILES["imagen"]["name"], PATHINFO_EXTENSION));
$rutaImagen = "img/productos/" . $codigo . "." . $extension;

// Guardar el producto. El id de la categoría se busca por su prefijo (PAP, ELE...)
$sql = "INSERT INTO productos (codigo, id_categoria, nombre, precio, existencias, descripcion, imagen)
        VALUES (?, (SELECT id_categoria FROM categorias WHERE prefijo = ?), ?, ?, ?, ?, ?)";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "sssdiss", $codigo, $prefijo, $nombre, $precio, $existencias, $descripcion, $rutaImagen);

if (!mysqli_stmt_execute($consulta)) {
    // 1062 = llave primaria repetida
    if (mysqli_errno($conexion) == 1062) {
        responder(array("ok" => false, "mensaje" => "Ese código ya existe en el inventario."));
    }
    responder(array("ok" => false, "mensaje" => "No se pudo guardar el producto."));
}

// El producto se guardó: ahora se mueve la imagen a su carpeta
move_uploaded_file($_FILES["imagen"]["tmp_name"], "../" . $rutaImagen);

// Bitácora: la carga inicial del producto es una entrada
$sql = "INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo)
        VALUES (?, ?, 'entrada', ?, ?, 'Registro de producto')";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "siii", $codigo, $_SESSION["id_usuario"], $existencias, $existencias);
mysqli_stmt_execute($consulta);

responder(array("ok" => true, "codigo" => $codigo, "imagen" => $rutaImagen));
