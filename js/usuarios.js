// Usuarios (solo Administrador): consultar, registrar, editar y eliminar
// clientes, encargados de almacén y administradores.

var cuerpoTabla = document.getElementById("tablaUsuarios");
var titulo = document.getElementById("tituloUsuarios");
var usuarios = []; // datos que llegaron de la base
var miId = 0; // id del administrador con la sesión (no se puede eliminar a sí mismo)

/* Expresiones regulares */
var patronNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ ._]{3,40}$/;
var patronCorreo =
  /^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;
var patronClave = /^\S{6,}$/; // mínimo 6 caracteres, sin espacios
var patronRol = /^[123]$/; // 1 Administrador, 2 Encargado, 3 Cliente

// Envía datos a un archivo PHP con POST y devuelve la respuesta JSON
function enviar(archivo, datos) {
  var formulario = new FormData();
  for (var campo in datos) {
    formulario.append(campo, datos[campo]);
  }
  return fetch(archivo, { method: "POST", body: formulario }).then(function (r) {
    return r.json();
  });
}

/* ---------- Tabla ---------- */

function htmlFila(usuario, posicion) {
  var botonEliminar =
    '<button type="button" class="btn btn-accion btn-eliminar" title="Eliminar usuario" aria-label="Eliminar usuario">' +
    '<img class="icono" src="img/iconos/trash_can.svg" alt="" /></button>';
  if (usuario.id === miId) {
    botonEliminar = ""; // no puede eliminar su propia cuenta
  }
  return (
    '<tr data-posicion="' + posicion + '">' +
    "<td>" + escaparHTML(usuario.nombre) + "</td>" +
    "<td>" + escaparHTML(usuario.correo) + "</td>" +
    "<td>" + escaparHTML(usuario.rol) + "</td>" +
    '<td class="acciones text-center text-nowrap">' +
    '<button type="button" class="btn btn-accion btn-editar" title="Editar usuario" aria-label="Editar usuario">' +
    '<img class="icono" src="img/iconos/pencil.svg" alt="" /></button>' +
    botonEliminar +
    "</td></tr>"
  );
}

function cargarUsuarios() {
  fetch("php/usuarios.php", { cache: "no-store" })
    .then(function (respuesta) {
      return respuesta.json();
    })
    .then(function (datos) {
      if (datos.sesion === false) {
        return; // sin sesión: sesion.js manda al login
      }
      if (!datos.ok) {
        mostrarAviso(datos.mensaje);
        return;
      }
      usuarios = datos.usuarios;
      miId = datos.miId;

      var html = "";
      for (var i = 0; i < usuarios.length; i++) {
        html += htmlFila(usuarios[i], i);
      }
      cuerpoTabla.innerHTML = html;
      titulo.textContent = "Usuarios registrados: " + usuarios.length;
    })
    .catch(function () {
      mostrarAviso("No se pudieron cargar los usuarios. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
}

/* ---------- Registrar (con confirmación Aceptar / Modificar) ---------- */

var formUsuario = document.getElementById("formUsuario");
var campoNombre = document.getElementById("nombre");
var campoCorreo = document.getElementById("correo");
var campoClave = document.getElementById("clave");
var campoRol = document.getElementById("rol");
var camposAlta = [campoNombre, campoCorreo, campoClave, campoRol];

var modalConfirmar = new bootstrap.Modal(document.getElementById("modalConfirmar"));
var pasoConfirmar = document.getElementById("pasoConfirmar");
var pasoGuardado = document.getElementById("pasoGuardado");
var botonAceptar = document.getElementById("btnAceptar");

formUsuario.addEventListener("submit", function (evento) {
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
  for (var i = 0; i < camposAlta.length; i++) {
    camposAlta[i].classList.remove("is-invalid");
  }

  if (patronNombre.test(campoNombre.value.trim()) === false) {
    error(campoNombre, "El nombre de usuario debe tener de 3 a 40 caracteres (letras, números, espacio, punto o guion bajo).");
  }
  if (patronCorreo.test(campoCorreo.value.trim()) === false) {
    error(campoCorreo, "Escribe un correo electrónico válido.");
  }
  if (patronClave.test(campoClave.value) === false) {
    error(campoClave, "La contraseña debe tener al menos 6 caracteres, sin espacios.");
  }
  if (patronRol.test(campoRol.value) === false) {
    error(campoRol, "Elige el rol del usuario.");
  }

  if (errores.length > 0) {
    mostrarAviso("Por favor corrige lo siguiente:\n- " + errores.join("\n- "), "error", function () {
      primerCampo.focus();
    });
    return;
  }

  // Datos correctos: se muestran para revisarlos (todavía no se guardan)
  document.getElementById("confAdmin").textContent =
    document.getElementById("usuarioActual").textContent;
  document.getElementById("confNombre").textContent = campoNombre.value.trim();
  document.getElementById("confCorreo").textContent = campoCorreo.value.trim();
  document.getElementById("confClave").textContent = "•".repeat(campoClave.value.length);
  document.getElementById("confRol").textContent = campoRol.options[campoRol.selectedIndex].text;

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
  fetch("php/registrar_usuario.php", { method: "POST", body: new FormData(formUsuario) })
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
      formUsuario.reset();
      cargarUsuarios();
    })
    .catch(function () {
      botonAceptar.disabled = false;
      mostrarAviso("No se pudo conectar con el servidor. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
});

// «Limpiar»: además de borrar los campos quita las marcas rojas
formUsuario.addEventListener("reset", function () {
  for (var i = 0; i < camposAlta.length; i++) {
    camposAlta[i].classList.remove("is-invalid");
  }
});

/* ---------- Editar y eliminar ---------- */

var modalEditar = new bootstrap.Modal(document.getElementById("modalEditar"));
var modalEliminar = new bootstrap.Modal(document.getElementById("modalEliminar"));
var formEditar = document.getElementById("formEditar");
var editarNombre = document.getElementById("editarNombre");
var editarCorreo = document.getElementById("editarCorreo");
var editarRol = document.getElementById("editarRol");
var editarClave = document.getElementById("editarClave");
var editarErrores = document.getElementById("editarErrores");
var camposEditar = [editarNombre, editarCorreo, editarRol, editarClave];

var usuarioSeleccionado = null;

cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target.closest("button");
  if (!boton) {
    return;
  }
  usuarioSeleccionado = usuarios[boton.closest("tr").dataset.posicion];

  if (boton.classList.contains("btn-editar")) {
    editarNombre.value = usuarioSeleccionado.nombre;
    editarCorreo.value = usuarioSeleccionado.correo;
    editarRol.value = usuarioSeleccionado.idRol;
    editarClave.value = "";
    editarErrores.classList.add("d-none");
    for (var i = 0; i < camposEditar.length; i++) {
      camposEditar[i].classList.remove("is-invalid");
    }
    modalEditar.show();
  } else if (boton.classList.contains("btn-eliminar")) {
    document.getElementById("eliminarNombre").textContent =
      usuarioSeleccionado.nombre + " · " + usuarioSeleccionado.correo;
    modalEliminar.show();
  }
});

formEditar.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var errores = [];
  for (var i = 0; i < camposEditar.length; i++) {
    camposEditar[i].classList.remove("is-invalid");
  }
  if (patronNombre.test(editarNombre.value.trim()) === false) {
    editarNombre.classList.add("is-invalid");
    errores.push("El nombre de usuario debe tener de 3 a 40 caracteres.");
  }
  if (patronCorreo.test(editarCorreo.value.trim()) === false) {
    editarCorreo.classList.add("is-invalid");
    errores.push("Escribe un correo electrónico válido.");
  }
  if (patronRol.test(editarRol.value) === false) {
    editarRol.classList.add("is-invalid");
    errores.push("Elige el rol del usuario.");
  }
  // La contraseña es opcional: solo se valida si se escribió una nueva
  if (editarClave.value !== "" && patronClave.test(editarClave.value) === false) {
    editarClave.classList.add("is-invalid");
    errores.push("La nueva contraseña debe tener al menos 6 caracteres, sin espacios.");
  }
  if (errores.length > 0) {
    editarErrores.innerHTML = errores.join("<br />");
    editarErrores.classList.remove("d-none");
    return;
  }

  enviar("php/editar_usuario.php", {
    id: usuarioSeleccionado.id,
    nombre: editarNombre.value.trim(),
    correo: editarCorreo.value.trim(),
    rol: editarRol.value,
    clave: editarClave.value,
  })
    .then(function (datos) {
      if (!datos.ok) {
        editarErrores.textContent = datos.mensaje;
        editarErrores.classList.remove("d-none");
        return;
      }
      modalEditar.hide();
      cargarUsuarios();
    })
    .catch(function () {
      mostrarAviso("No se pudieron guardar los cambios.");
    });
});

document.getElementById("btnConfirmarEliminar").addEventListener("click", function () {
  enviar("php/eliminar_usuario.php", { id: usuarioSeleccionado.id })
    .then(function (datos) {
      modalEliminar.hide();
      if (!datos.ok) {
        mostrarAviso(datos.mensaje);
        return;
      }
      cargarUsuarios();
    })
    .catch(function () {
      mostrarAviso("No se pudo eliminar el usuario.");
    });
});

cargarUsuarios();
