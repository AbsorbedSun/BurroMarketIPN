// Inicio de sesión
// 1) Valida en el navegador: correo con formato válido y contraseña de mínimo 6 caracteres.
// 2) Envía los datos a php/login.php, que los revisa en la base de datos.

var formulario = document.querySelector("form");
var campoCorreo = document.getElementById("correo");
var campoClave = document.getElementById("clave");
var botonEntrar = formulario.querySelector("button");

// Correo: usuario@dominio.ext (sin dobles arrobas ni dobles puntos)
var patronCorreo =
  /^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;

// Marca el campo en rojo, avisa y deja el cursor en él
function marcarError(campo, mensaje) {
  campo.classList.add("is-invalid");
  alert(mensaje);
  campo.focus();
}

// Si ya hay una sesión iniciada no se pide entrar otra vez: se va al panel
fetch("php/estado-sesion.php", { cache: "no-store" })
  .then(function (respuesta) {
    return respuesta.json();
  })
  .then(function (datos) {
    if (datos.sesion) {
      window.location.replace("panel.html");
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
  } else if (clave.trim() === "") {
    marcarError(campoClave, "Escribe tu contraseña.");
  } else if (clave.length < 6) {
    marcarError(campoClave, "La contraseña debe tener al menos 6 caracteres.");
  } else {
    // Datos válidos: se revisan en la base de datos
    botonEntrar.disabled = true;

    fetch("php/login.php", { method: "POST", body: new FormData(formulario) })
      .then(function (respuesta) {
        return respuesta.json();
      })
      .then(function (datos) {
        if (datos.ok) {
          window.location.replace("panel.html");
        } else {
          botonEntrar.disabled = false;
          campoCorreo.classList.add("is-invalid");
          campoClave.classList.add("is-invalid");
          alert(datos.mensaje);
          campoClave.value = "";
          campoClave.focus();
        }
      })
      .catch(function () {
        botonEntrar.disabled = false;
        alert("No se pudo conectar con el servidor. Revisa que Apache esté encendido.");
      });
  }
});

// Aviso cuando una página de administración nos regresó aquí sin sesión
if (new URLSearchParams(window.location.search).get("aviso") === "sesion") {
  alert("Debes iniciar sesión para entrar a la zona de administración.");
}
