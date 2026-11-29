<?php
// Inicia la sesión de PHP.
// Los archivos de la zona de administración llaman a requiereSesion().

session_start();

// Si no hay sesión, responde con error y termina
function requiereSesion()
{
    if (!isset($_SESSION["id_usuario"])) {
        responder(array("ok" => false, "sesion" => false, "mensaje" => "Debes iniciar sesión."));
    }
}
