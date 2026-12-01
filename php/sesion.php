<?php
session_start();

// Roles: 1 Administrador, 2 Encargado, 3 Cliente

function requiereSesion()
{
    if (!isset($_SESSION["id_rol"]) || $_SESSION["id_rol"] == 3) {
        responder(array("ok" => false, "sesion" => false, "mensaje" => "Debes iniciar sesión."));
    }
}

function requiereAdministrador()
{
    requiereSesion();
    if ($_SESSION["id_rol"] != 1) {
        responder(array("ok" => false, "mensaje" => "Solo el administrador puede hacer esta acción."));
    }
}
