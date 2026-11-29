// Menú de las páginas públicas (Inicio, Catálogo e Inicio de sesión)
// Si ya hay una sesión iniciada, el botón «Admin» cambia a «Mi panel»
// y lleva directo al panel, sin volver a pedir la contraseña.

fetch("php/estado-sesion.php", { cache: "no-store" })
  .then(function (respuesta) {
    return respuesta.json();
  })
  .then(function (datos) {
    if (!datos.sesion) {
      return;
    }

    var botonAdmin = document.querySelector(".navbar .btn-pr");
    if (botonAdmin) {
      botonAdmin.href = "panel.html";
      botonAdmin.innerHTML =
        '<img class="icono" src="img/iconos/user.svg" alt="" /> Mi panel';
    }

    // Botón «Soy administrador» de la página de inicio
    var botonInicio = document.getElementById("btnSoyAdmin");
    if (botonInicio) {
      botonInicio.href = "panel.html";
      botonInicio.textContent = "Ir a mi panel";
    }
  })
  .catch(function () {});
