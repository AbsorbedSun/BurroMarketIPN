// Menú de las páginas públicas (Inicio, Catálogo, Iniciar sesión y Registro)
// Si ya hay una sesión iniciada, cambia el botón «Iniciar sesión»:
//   - Administrador o Encargado: «Mi panel», sin volver a pedir la contraseña
//   - Cliente: «Cerrar sesión»
// Y para todos agrega un saludo «Hola, nombre» antes del botón.

fetch("php/estado_sesion.php", { cache: "no-store" })
  .then(function (respuesta) {
    return respuesta.json();
  })
  .then(function (datos) {
    if (!datos.sesion) {
      return;
    }

    var botonSesion = document.querySelector(".navbar .btn-pr");
    var botonInicio = document.getElementById("btnSoyAdmin"); // solo en index.html

    // Saludo «Hola, nombre» separado del botón (lo ven todos los que tienen sesión)
    if (botonSesion) {
      var saludo = document.createElement("li");
      saludo.className = "nav-item me-lg-3 my-2 my-lg-0";
      saludo.innerHTML =
        '<span class="saludo-usuario"><span class="avatar">' +
        '<img class="icono" src="img/iconos/user.svg" alt="" /></span>' +
        "Hola, <b></b></span>";
      saludo.querySelector("b").textContent = datos.nombre;
      botonSesion.parentElement.before(saludo);
    }

    if (datos.idRol === 3) {
      // Cliente
      if (botonSesion) {
        botonSesion.href = "php/logout.php";
        botonSesion.innerHTML =
          '<img class="icono" src="img/iconos/right_from_bracket.svg" alt="" /> Cerrar sesión';
      }
      if (botonInicio) {
        botonInicio.classList.add("d-none");
      }
      return;
    }

    // Administrador o Encargado
    var panel = datos.idRol === 1 ? "panel.html" : "existencias_bajas.html";
    if (botonSesion) {
      botonSesion.href = panel;
      botonSesion.innerHTML =
        '<img class="icono" src="img/iconos/user.svg" alt="" /> Mi panel';
    }
    if (botonInicio) {
      botonInicio.href = panel;
      botonInicio.textContent = "Ir a mi panel";
    }
  })
  .catch(function () {});
