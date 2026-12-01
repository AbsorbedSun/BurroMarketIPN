// Registro de clientes
// 1) «Registrar»: valida con expresiones regulares y muestra los datos (todavía no se guardan)
// 2) «Aceptar»: los guarda en la base (php/registrar_usuario.php)
// 3) «Modificar»: cierra la ventana y deja los datos en el formulario

var formulario = document.getElementById("formRegistroCliente");
var campoNombre = document.getElementById("nombre");
var campoCorreo = document.getElementById("correo");
var campoClave = document.getElementById("clave");
var campos = [campoNombre, campoCorreo, campoClave];

var modalConfirmar = new bootstrap.Modal(document.getElementById("modalConfirmar"));
var pasoConfirmar = document.getElementById("pasoConfirmar");
var pasoGuardado = document.getElementById("pasoGuardado");
var botonAceptar = document.getElementById("btnAceptar");

/* Expresiones regulares */
var patronNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ ._]{3,40}$/; // letras, números, espacio, punto o guion bajo
var patronCorreo =
  /^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;
var patronClave = /^\S{6,}$/; // mínimo 6 caracteres, sin espacios

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var errores = [];
  var primerCampo = null;

  function error(campo, mensaje) {
    campo.classList.add("is-invalid");
    errores.push(mensaje);
    if (primerCampo === null) {
      primerCampo = campo;
    }
  }

  for (var i = 0; i < campos.length; i++) {
    campos[i].classList.remove("is-invalid");
  }

  var nombre = campoNombre.value.trim();
  var correo = campoCorreo.value.trim();
  var clave = campoClave.value;

  if (patronNombre.test(nombre) === false) {
    error(campoNombre, "El nombre de usuario debe tener de 3 a 40 caracteres (letras, números, espacio, punto o guion bajo).");
  }
  if (patronCorreo.test(correo) === false) {
    error(campoCorreo, "Escribe un correo electrónico válido (ejemplo: usuario@dominio.com).");
  }
  if (patronClave.test(clave) === false) {
    error(campoClave, "La contraseña debe tener al menos 6 caracteres, sin espacios.");
  }

  if (errores.length > 0) {
    mostrarAviso("Por favor corrige lo siguiente:\n- " + errores.join("\n- "), "error", function () {
      primerCampo.focus();
    });
    return;
  }

  // Datos correctos: se muestran para revisarlos (la contraseña con puntos)
  document.getElementById("confNombre").textContent = nombre;
  document.getElementById("confUsuario").textContent = nombre;
  document.getElementById("confCorreo").textContent = correo;
  document.getElementById("confClave").textContent = "•".repeat(clave.length);

  pasoConfirmar.classList.remove("d-none");
  pasoGuardado.classList.add("d-none");
  modalConfirmar.show();
});

// «Modificar»: regresa al formulario con los datos escritos
document.getElementById("btnModificar").addEventListener("click", function () {
  modalConfirmar.hide();
  campoNombre.focus();
});

// «Aceptar»: hasta ahora se guarda en la base de datos
botonAceptar.addEventListener("click", function () {
  botonAceptar.disabled = true;

  fetch("php/registrar_usuario.php", { method: "POST", body: new FormData(formulario) })
    .then(function (respuesta) {
      return respuesta.json();
    })
    .then(function (datos) {
      botonAceptar.disabled = false;
      if (!datos.ok) {
        modalConfirmar.hide();
        campoCorreo.classList.add("is-invalid");
        mostrarAviso(datos.mensaje, "error", function () {
          campoCorreo.focus();
        });
        return;
      }
      pasoConfirmar.classList.add("d-none");
      pasoGuardado.classList.remove("d-none");
      formulario.reset();
    })
    .catch(function () {
      botonAceptar.disabled = false;
      mostrarAviso("No se pudo conectar con el servidor. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
});

// «Limpiar»: además de borrar los campos quita las marcas rojas
formulario.addEventListener("reset", function () {
  for (var i = 0; i < campos.length; i++) {
    campos[i].classList.remove("is-invalid");
  }
});
