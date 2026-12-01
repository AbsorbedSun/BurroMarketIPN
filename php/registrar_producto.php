<?php
require "conexion.php";
require "sesion.php";
requiereSesion();

$prefijo     = $_POST["categoria"];
$codigo      = strtoupper($_POST["codigo"]);
$nombre      = $_POST["nombre"];
$precio      = $_POST["precio"];
$existencias = $_POST["existencias"];
$descripcion = $_POST["descripcion"];

// Se añade el producto
$sql = "INSERT INTO productos (codigo, id_categoria, nombre, precio, existencias, descripcion)
        VALUES (?, (SELECT id_categoria FROM categorias WHERE prefijo = ?), ?, ?, ?, ?)";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "sssdis", $codigo, $prefijo, $nombre, $precio, $existencias, $descripcion);

if (!mysqli_stmt_execute($consulta)) {
    if (mysqli_errno($conexion) == 1062) { // código repetido
        responder(array("ok" => false, "mensaje" => "Ese código ya existe en el inventario."));
    }
    responder(array("ok" => false, "mensaje" => "No se pudo guardar el producto."));
}

// Si la imagen no se puede guardar, el producto queda sin imagen
if (isset($_FILES["imagen"])) {
    $extension   = strtolower(pathinfo($_FILES["imagen"]["name"], PATHINFO_EXTENSION));
    $rutaImagen  = "img/productos/" . $codigo . "." . $extension;
    $rutaArchivo = __DIR__ . "/../" . $rutaImagen; // ruta completa en el disco

    // @ evita que un aviso de PHP rompa la respuesta JSON
    if (@move_uploaded_file($_FILES["imagen"]["tmp_name"], $rutaArchivo)) {
        // Se guarda la ruta de la imagen
        $sql = "UPDATE productos SET imagen = ? WHERE codigo = ?";
        $consulta = mysqli_prepare($conexion, $sql);
        mysqli_stmt_bind_param($consulta, "ss", $rutaImagen, $codigo);
        mysqli_stmt_execute($consulta);
    }
}

// Se registra la entrada en la bitácora
$sql = "INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo)
        VALUES (?, ?, 'entrada', ?, ?, 'Registro de producto')";
$consulta = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($consulta, "siii", $codigo, $_SESSION["id_usuario"], $existencias, $existencias);
mysqli_stmt_execute($consulta);

responder(array("ok" => true));
