// Control de sesión para las páginas de administración.
// Pregunta a PHP (php/estado_sesion.php) si hay sesión y cuál es el rol:
//   1 = Administrador: entra a todo
//   2 = Encargado de almacén: solo Existencias bajas y Registrar producto
//   3 = Cliente: no entra a la zona de administración
// La página se oculta mientras llega la respuesta para que no se vea sin permiso.

document.documentElement.style.visibility = "hidden";

// Páginas que solo puede abrir el Administrador
var paginasSoloAdmin = ["panel.html", "inventario.html", "usuarios.html"];

// Nombre de la página actual, por ejemplo "panel.html"
function paginaActual() {
  var partes = window.location.pathname.split("/");
  return partes[partes.length - 1];
}

function revisarSesion() {
  fetch("php/estado_sesion.php", { cache: "no-store" })
    .then(function (respuesta) {
      return respuesta.json();
    })
    .then(function (datos) {
      // Sin sesión o cliente: al login
      if (!datos.sesion || datos.idRol === 3) {
        window.location.replace("login.html?aviso=sesion");
        return;
      }
      // Encargado en una página del administrador: a su panel
      if (datos.idRol === 2 && paginasSoloAdmin.indexOf(paginaActual()) !== -1) {
        window.location.replace("existencias_bajas.html");
        return;
      }
      mostrarUsuario(datos);
      document.documentElement.style.visibility = "visible";
    })
    .catch(function () {
      document.documentElement.style.visibility = "visible";
      mostrarAviso("No se pudo comprobar la sesión. Revisa que Apache esté encendido.", "error", function () {
        window.location.replace("login.html");
      });
    });
}

// Nombre del usuario, insignia de existencias bajas y menú según el rol
function mostrarUsuario(datos) {
  var usuario = document.getElementById("usuarioActual");
  if (usuario) {
    usuario.textContent = datos.nombre;
  }

  var insignia = document.getElementById("insigniaBajas");
  if (insignia) {
    insignia.textContent = datos.bajas;
    if (datos.bajas === 0) {
      insignia.classList.add("d-none");
    } else {
      insignia.classList.remove("d-none");
    }
  }

  // El encargado no ve los enlaces a las páginas del administrador
  if (datos.idRol === 2) {
    var enlaces = document.querySelectorAll(".sidebar a");
    for (var i = 0; i < enlaces.length; i++) {
      if (paginasSoloAdmin.indexOf(enlaces[i].getAttribute("href")) !== -1) {
        enlaces[i].classList.add("d-none");
      }
    }
  }
}

revisarSesion();

// Si el usuario regresa con «Atrás» después de cerrar sesión, la página puede
// venir de la memoria del navegador: se revisa otra vez
window.addEventListener("pageshow", function (evento) {
  if (evento.persisted) {
    document.documentElement.style.visibility = "hidden";
    revisarSesion();
  }
});
