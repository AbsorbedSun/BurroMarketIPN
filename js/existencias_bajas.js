// Existencias bajas: tarjetas con los datos de php/existencias_bajas.php
// y validación de «Cantidad a agregar» antes de reabastecer

var lista = document.getElementById("listaBajas");
var titulo = document.getElementById("tituloBajas");
var formulario = document.getElementById("formReabastecer");
var campoCantidad = document.getElementById("reabCantidad");
var modalReabastecer = new bootstrap.Modal(
  document.getElementById("modalReabastecer"),
);

var productos = []; // datos que llegaron de la base

// Solo dígitos (sin decimales, signos ni letras)
var patronCantidad = /^[0-9]+$/;

// Marca el campo en rojo, avisa y deja el cursor en él
function marcarError(campo, mensaje) {
  campo.classList.add("is-invalid");
  mostrarAviso(mensaje, "error", function () {
    campo.focus();
  });
}

// Crea la tarjeta de un producto por agotarse
function htmlTarjeta(producto, posicion) {
  // Crítico: la mitad del mínimo o menos
  var critico = producto.existencias * 2 <= producto.stockMinimo;
  var porcentaje = Math.round((producto.existencias / producto.stockMinimo) * 100);
  if (porcentaje > 100) {
    porcentaje = 100;
  }
  var nombre = escaparHTML(producto.nombre);

  return (
    '<div class="col-12 col-md-6">' +
    '<article class="card baja ' + (critico ? "baja-critico" : "baja-bajo") + ' h-100">' +
    '<div class="card-body">' +
    '<div class="baja-top">' +
    '<h2 class="baja-nombre">' + nombre + "</h2>" +
    (critico
      ? '<span class="badge rounded-pill b-critico">Crítico</span>'
      : '<span class="badge rounded-pill b-naranja">Bajo</span>') +
    "</div>" +
    '<div class="baja-meta">' + producto.codigo + " · " + escaparHTML(producto.categoria) + "</div>" +
    '<div class="baja-cant">' +
    "<div><b>" + producto.existencias + "</b><span>piezas</span></div>" +
    "<small>Mínimo: " + producto.stockMinimo + "</small>" +
    "</div>" +
    '<div class="progress baja-barra" role="progressbar" aria-label="Existencias de ' + nombre + '"' +
    ' aria-valuenow="' + producto.existencias + '" aria-valuemin="0" aria-valuemax="' + producto.stockMinimo + '">' +
    '<div class="progress-bar" style="width: ' + porcentaje + '%"></div>' +
    "</div>" +
    '<button class="btn btn-az w-100" type="button" data-posicion="' + posicion + '">Reabastecer producto</button>' +
    "</div></article></div>"
  );
}

// Pide los productos por agotarse y dibuja las tarjetas
function cargarBajas() {
  fetch("php/existencias_bajas.php", { cache: "no-store" })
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
      productos = datos.productos;

      var html = "";
      for (var i = 0; i < productos.length; i++) {
        html += htmlTarjeta(productos[i], i);
      }
      if (productos.length === 0) {
        html = '<p class="muted">No hay productos por agotarse.</p>';
      }
      lista.innerHTML = html;

      if (productos.length === 1) {
        titulo.textContent = "1 producto por agotarse";
      } else {
        titulo.textContent = productos.length + " productos por agotarse";
      }
      revisarSesion(); // actualiza la insignia de la barra lateral (sesion.js)
    })
    .catch(function () {
      mostrarAviso("No se pudieron cargar los productos. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
}

// Botón «Reabastecer producto»: abre la ventana con el producto elegido
lista.addEventListener("click", function (evento) {
  var boton = evento.target.closest("button[data-posicion]");
  if (!boton) {
    return;
  }
  var producto = productos[boton.dataset.posicion];
  document.getElementById("reabProducto").textContent = producto.nombre;
  document.getElementById("reabCodigo").value = producto.codigo;
  campoCantidad.value = "";
  campoCantidad.classList.remove("is-invalid");
  modalReabastecer.show();
});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var cantidad = campoCantidad.value.trim();
  campoCantidad.classList.remove("is-invalid");

  if (cantidad === "") {
    marcarError(campoCantidad, "Escribe la cantidad a agregar.");
  } else if (patronCantidad.test(cantidad) === false) {
    marcarError(
      campoCantidad,
      "Escribe un número entero positivo (sin decimales ni signos).",
    );
  } else if (Number(cantidad) < 1) {
    marcarError(campoCantidad, "La cantidad debe ser al menos 1.");
  } else if (Number(cantidad) > 10000) {
    marcarError(campoCantidad, "La cantidad máxima por reabastecimiento es 10,000.");
  } else {
    // Cantidad válida: se guarda en la base de datos
    fetch("php/reabastecer.php", { method: "POST", body: new FormData(formulario) })
      .then(function (respuesta) {
        return respuesta.json();
      })
      .then(function (datos) {
        if (!datos.ok) {
          marcarError(campoCantidad, datos.mensaje);
          return;
        }
        modalReabastecer.hide();
        mostrarAviso(datos.mensaje, "exito");
        cargarBajas();
      })
      .catch(function () {
        mostrarAviso("No se pudo guardar. Revisa que Apache y MySQL estén encendidos en XAMPP.");
      });
  }
});

cargarBajas();
