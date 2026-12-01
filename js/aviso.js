// Ventana de aviso con el diseño del proyecto (reemplaza a los alert() del navegador).
//
// Uso:  mostrarAviso("mensaje");                        → error (por defecto)
//       mostrarAviso("mensaje", "exito");               → algo salió bien
//       mostrarAviso("mensaje", "info");                → aviso informativo
//       mostrarAviso("mensaje", "error", function () {  → hace algo al cerrarla
//         campo.focus();
//       });
//
// Si el mensaje trae una lista ("Texto:\n\n- uno\n- dos") se muestra con viñetas.

var ventanaAviso = null; // la ventana se crea una sola vez

var TIPOS_AVISO = {
  error: { titulo: "Revisa los datos", icono: "img/iconos/triangle_exclamation.svg" },
  exito: { titulo: "¡Listo!", icono: "img/iconos/clipboard_check.svg" },
  info: { titulo: "Aviso", icono: "img/iconos/circle_user.svg" },
};

function crearVentanaAviso() {
  var div = document.createElement("div");
  div.className = "modal fade modal-aviso";
  div.id = "ventanaAviso";
  div.tabIndex = -1;
  div.setAttribute("aria-labelledby", "avisoTitulo");
  div.setAttribute("aria-hidden", "true");
  div.innerHTML =
    '<div class="modal-dialog modal-dialog-centered">' +
    '<div class="modal-content popup text-center">' +
    '<button type="button" class="btn-close ms-auto" data-bs-dismiss="modal" aria-label="Cerrar"></button>' +
    '<span class="aviso-ic mx-auto mb-3"><img class="icono" id="avisoIcono" src="" alt="" /></span>' +
    '<h2 class="h4 mb-2" id="avisoTitulo"></h2>' +
    '<div class="aviso-texto mb-4" id="avisoMensaje"></div>' +
    '<button type="button" class="btn btn-az w-100" data-bs-dismiss="modal">Entendido</button>' +
    "</div></div>";
  document.body.appendChild(div);

  // Si se abre encima de otra ventana, su fondo oscuro también queda encima
  div.addEventListener("shown.bs.modal", function () {
    var fondos = document.querySelectorAll(".modal-backdrop");
    fondos[fondos.length - 1].classList.add("fondo-aviso");
  });

  ventanaAviso = new bootstrap.Modal(div);
}

function mostrarAviso(mensaje, tipo, alCerrar) {
  if (ventanaAviso === null) {
    crearVentanaAviso();
  }
  var datos = TIPOS_AVISO[tipo] || TIPOS_AVISO.error;
  var div = document.getElementById("ventanaAviso");

  div.querySelector(".aviso-ic").className = "aviso-ic aviso-" + (TIPOS_AVISO[tipo] ? tipo : "error") + " mx-auto mb-3";
  document.getElementById("avisoIcono").src = datos.icono;
  document.getElementById("avisoTitulo").textContent = datos.titulo;

  // Texto normal o texto con lista de puntos
  var caja = document.getElementById("avisoMensaje");
  caja.innerHTML = "";
  var partes = String(mensaje).split("\n- ");
  var parrafo = document.createElement("p");
  parrafo.className = "mb-2";
  parrafo.textContent = partes[0].trim();
  caja.appendChild(parrafo);
  if (partes.length > 1) {
    var lista = document.createElement("ul");
    lista.className = "text-start small mb-0";
    for (var i = 1; i < partes.length; i++) {
      var punto = document.createElement("li");
      punto.textContent = partes[i];
      lista.appendChild(punto);
    }
    caja.appendChild(lista);
  }

  // Lo que se hace al cerrar (por ejemplo, poner el cursor en el campo con error)
  if (alCerrar) {
    div.addEventListener("hidden.bs.modal", alCerrar, { once: true });
  }

  ventanaAviso.show();
}
