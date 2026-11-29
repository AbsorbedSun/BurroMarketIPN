<?php
// Cerrar sesión: borra los datos de la sesión y regresa al inicio
session_start();

$_SESSION = array();
session_destroy();

header("Location: ../index.html");
exit;
