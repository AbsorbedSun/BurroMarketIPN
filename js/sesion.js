// Control de sesión para las páginas de administración.
// Pregunta a PHP (php/estado-sesion.php) si hay una sesión iniciada.
// La página se oculta mientras llega la respuesta para que no se vea sin sesión.

document.documentElement.style.visibility = "hidden";

function revisarSesion() {
  fetch("php/estado-sesion.php", { cache: "no-store" })
    .then(function (respuesta) {
      return respuesta.json();
    })
    .then(function (datos) {
      if (!datos.sesion) {
        // Sin sesión: se regresa al login con un aviso
        window.location.replace("login.html?aviso=sesion");
        return;
      }
      mostrarUsuario(datos);
      document.documentElement.style.visibility = "visible";
    })
    .catch(function () {
      alert("No se pudo comprobar la sesión. Revisa que Apache esté encendido.");
      window.location.replace("login.html");
    });
}

// Nombre del usuario en la barra superior e insignia de existencias bajas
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
