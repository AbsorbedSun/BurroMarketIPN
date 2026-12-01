// Inicio de sesión
// 1) Valida en el navegador: correo con formato válido y contraseña de mínimo 6 caracteres.
// 2) Envía los datos a php/login.php, que los revisa en la base de datos.

var formulario = document.querySelector("form");
var campoCorreo = document.getElementById("correo");
var campoClave = document.getElementById("clave");
var botonEntrar = formulario.querySelector("button[type=submit]");

// Correo: usuario@dominio.ext (sin dobles arrobas ni dobles puntos)
var patronCorreo =
  /^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;
// Contraseña: mínimo 6 caracteres, sin espacios
var patronClave = /^\S{6,}$/;

// Página de inicio de cada rol: 1 Administrador, 2 Encargado, 3 Cliente
function paginaDelRol(idRol) {
  if (idRol === 1) {
    return "panel.html";
  } else if (idRol === 2) {
    return "existencias_bajas.html";
  }
  return "catalogo.html";
}

// Marca el campo en rojo, avisa y deja el cursor en él
function marcarError(campo, mensaje) {
  campo.classList.add("is-invalid");
  mostrarAviso(mensaje, "error", function () {
    campo.focus();
  });
}

// Si ya hay una sesión iniciada no se pide entrar otra vez: se va al panel
fetch("php/estado_sesion.php", { cache: "no-store" })
  .then(function (respuesta) {
    return respuesta.json();
  })
  .then(function (datos) {
    if (datos.sesion) {
      window.location.replace(paginaDelRol(datos.idRol));
    }
  })
  .catch(function () {});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // los datos se envían con fetch, no en la URL

  var correo = campoCorreo.value.trim();
  var clave = campoClave.value;

  // Limpia las marcas de un intento anterior
  campoCorreo.classList.remove("is-invalid");
  campoClave.classList.remove("is-invalid");

  if (correo === "") {
    marcarError(campoCorreo, "Escribe tu correo electrónico.");
  } else if (patronCorreo.test(correo) === false) {
    marcarError(
      campoCorreo,
      "Escribe un correo electrónico válido (ejemplo: usuario@dominio.com).",
    );
  } else if (clave === "") {
    marcarError(campoClave, "Escribe tu contraseña.");
  } else if (patronClave.test(clave) === false) {
    marcarError(campoClave, "La contraseña debe tener al menos 6 caracteres, sin espacios.");
  } else {
    // Datos válidos: se revisan en la base de datos
    botonEntrar.disabled = true;

    fetch("php/login.php", { method: "POST", body: new FormData(formulario) })
      .then(function (respuesta) {
        return respuesta.json();
      })
      .then(function (datos) {
        if (datos.ok) {
          window.location.replace(paginaDelRol(datos.idRol));
        } else {
          botonEntrar.disabled = false;
          campoCorreo.classList.add("is-invalid");
          campoClave.classList.add("is-invalid");
          campoClave.value = "";
          mostrarAviso(datos.mensaje, "error", function () {
            campoClave.focus();
          });
        }
      })
      .catch(function () {
        botonEntrar.disabled = false;
        mostrarAviso("No se pudo conectar con el servidor. Revisa que Apache esté encendido.");
      });
  }
});

// Aviso cuando una página de administración nos regresó aquí sin sesión
if (new URLSearchParams(window.location.search).get("aviso") === "sesion") {
  mostrarAviso("Debes iniciar sesión para entrar a la zona de administración.", "info");
}

// Botón «Limpiar»: además de borrar los campos quita las marcas rojas
formulario.addEventListener("reset", function () {
  campoCorreo.classList.remove("is-invalid");
  campoClave.classList.remove("is-invalid");
});
