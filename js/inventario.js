// Inventario: tabla con los datos de php/inventario.php,
// buscador con validación y acciones de editar y eliminar

var formulario = document.querySelector("form");
var campoBusqueda = document.getElementById("q");
var campoCategoria = document.getElementById("cat");
var cuerpoTabla = document.getElementById("tablaInventario");
var caption = document.querySelector(".tabla-inventario caption");

var productos = []; // datos que llegaron de la base

// Insignia de estado según las existencias y el stock mínimo
function insigniaEstado(producto) {
  if (producto.existencias === 0) {
    return '<span class="badge rounded-pill b-rojo">Agotado</span>';
  } else if (producto.existencias <= producto.stockMinimo) {
    return '<span class="badge rounded-pill b-naranja">Bajo</span>';
  }
  return '<span class="badge rounded-pill b-verde">Disponible</span>';
}

// Crea la fila de un producto
function htmlFila(producto, posicion) {
  return (
    '<tr data-posicion="' + posicion + '">' +
    '<th scope="row">' + producto.codigo + "</th>" +
    "<td>" + escaparHTML(producto.nombre) + "</td>" +
    "<td>" + escaparHTML(producto.categoria) + "</td>" +
    "<td>" + formatoDinero(producto.precio) + "</td>" +
    "<td>" + producto.existencias + "</td>" +
    "<td>" + formatoDinero(producto.precio * producto.existencias) + "</td>" +
    "<td>" + insigniaEstado(producto) + "</td>" +
    '<td class="acciones">' +
    '<button type="button" class="btn btn-accion btn-editar" title="Editar producto" aria-label="Editar producto">' +
    '<img class="icono" src="img/iconos/pencil.svg" alt="" /></button>' +
    '<button type="button" class="btn btn-accion btn-eliminar" title="Eliminar producto" aria-label="Eliminar producto">' +
    '<img class="icono" src="img/iconos/trash_can.svg" alt="" /></button>' +
    "</td></tr>"
  );
}

// Dibuja la tabla con todos los productos
function dibujarTabla() {
  var html = "";
  for (var i = 0; i < productos.length; i++) {
    html += htmlFila(productos[i], i);
  }
  cuerpoTabla.innerHTML = html;
  filtrarTabla();
}

// Las filas se consultan cada vez porque la tabla se vuelve a dibujar
function obtenerFilas() {
  return cuerpoTabla.querySelectorAll("tr");
}

// Recalcula las tarjetas de resumen y el texto de la tabla
function actualizarResumen() {
  var filas = obtenerFilas();
  var unidades = 0;
  var valor = 0;
  var visibles = 0;

  for (var i = 0; i < productos.length; i++) {
    unidades = unidades + productos[i].existencias;
    valor = valor + productos[i].precio * productos[i].existencias;
  }
  for (var j = 0; j < filas.length; j++) {
    if (!filas[j].hidden) {
      visibles = visibles + 1;
    }
  }

  document.getElementById("totalProductos").textContent = productos.length;
  document.getElementById("totalUnidades").textContent =
    unidades.toLocaleString("es-MX");
  document.getElementById("totalValor").textContent = formatoDinero(valor);

  if (visibles === filas.length) {
    caption.textContent =
      "Inventario de BurroMarket IPN: " + filas.length + " productos";
  } else {
    caption.textContent =
      "Inventario de BurroMarket IPN: " +
      visibles +
      " de " +
      filas.length +
      " productos";
  }
}

// Muestra solo las filas que coinciden con el texto y la categoría.
// Devuelve cuántas quedaron visibles.
function filtrarTabla() {
  var texto = campoBusqueda.value.trim().toLowerCase();
  var categoria = campoCategoria.value;
  var filas = obtenerFilas();
  var visibles = 0;

  for (var i = 0; i < filas.length; i++) {
    var codigo = filas[i].querySelector("th").textContent.toLowerCase();
    var nombre = filas[i].querySelector("td").textContent.toLowerCase();

    var coincideTexto = codigo.includes(texto) || nombre.includes(texto);
    var coincideCategoria =
      categoria === "" || codigo.startsWith(categoria.toLowerCase());

    if (coincideTexto && coincideCategoria) {
      filas[i].hidden = false;
      visibles = visibles + 1;
    } else {
      filas[i].hidden = true;
    }
  }

  actualizarResumen();
  return visibles;
}

// Pide los productos a la base de datos y dibuja la tabla
function cargarInventario() {
  fetch("php/inventario.php", { cache: "no-store" })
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
      dibujarTabla();
      revisarSesion(); // actualiza la insignia de existencias bajas (sesion.js)
    })
    .catch(function () {
      mostrarAviso("No se pudo cargar el inventario. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
}

// Envía datos a un archivo PHP con POST y devuelve la respuesta JSON
function enviar(archivo, datos) {
  var formulario = new FormData();
  for (var campo in datos) {
    formulario.append(campo, datos[campo]);
  }
  return fetch(archivo, { method: "POST", body: formulario }).then(
    function (respuesta) {
      return respuesta.json();
    },
  );
}

/* ---------- Buscador ---------- */

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var texto = campoBusqueda.value.trim().toLowerCase();

  // Solo letras, números y espacios
  var caracteresValidos = /^[a-z0-9áéíóúüñ ]*$/.test(texto);

  // Validaciones

  if (texto.length === 1) {
    mostrarAviso("Escribe al menos 2 caracteres.");
  } else if (texto.length > 30) {
    mostrarAviso("Máximo 30 caracteres.");
  } else if (!caracteresValidos) {
    mostrarAviso("No se permiten caracteres especiales.");
  } else if (filtrarTabla() === 0) {
    mostrarAviso("No se encontraron productos con ese criterio.", "info");
  }
});

/* ---------- Acciones: editar y eliminar ---------- */

var modalEditar = new bootstrap.Modal(document.getElementById("modalEditar"));
var modalEliminar = new bootstrap.Modal(
  document.getElementById("modalEliminar"),
);

var formEditar = document.getElementById("formEditar");
var editarCodigo = document.getElementById("editarCodigo");
var editarCategoria = document.getElementById("editarCategoria");
var editarNombre = document.getElementById("editarNombre");
var editarPrecio = document.getElementById("editarPrecio");
var editarExistencias = document.getElementById("editarExistencias");
var editarDescripcion = document.getElementById("editarDescripcion");
var editarErrores = document.getElementById("editarErrores");
var editarSubtitulo = document.getElementById("editarSubtitulo");

var patronNombre = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]+$/; // solo letras y espacios
var patronPrecio = /^([0-9]+(\.[0-9]{1,2})?|\.[0-9]{1,2})$/; // hasta 2 decimales
var patronEntero = /^[0-9]+$/; // solo dígitos
var patronDescripcion = /^[\s\S]{10,200}$/; // de 10 a 200 caracteres

var productoSeleccionado = null; // producto que se está editando o eliminando

// Un solo escuchador para todos los botones de la tabla
cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target.closest("button");
  if (!boton) {
    return;
  }
  var fila = boton.closest("tr");
  productoSeleccionado = productos[fila.dataset.posicion];

  if (boton.classList.contains("btn-editar")) {
    editarCodigo.value = productoSeleccionado.codigo;
    editarCategoria.value = productoSeleccionado.categoria;
    editarNombre.value = productoSeleccionado.nombre;
    editarPrecio.value = productoSeleccionado.precio.toFixed(2);
    editarExistencias.value = productoSeleccionado.existencias;
    editarDescripcion.value = productoSeleccionado.descripcion;
    editarSubtitulo.textContent = productoSeleccionado.nombre;

    // Limpiar errores de una edición anterior
    editarErrores.classList.add("d-none");
    editarNombre.classList.remove("is-invalid");
    editarPrecio.classList.remove("is-invalid");
    editarExistencias.classList.remove("is-invalid");
    editarDescripcion.classList.remove("is-invalid");

    modalEditar.show();
  } else if (boton.classList.contains("btn-eliminar")) {
    document.getElementById("eliminarNombre").textContent =
      productoSeleccionado.codigo + " · " + productoSeleccionado.nombre;
    modalEliminar.show();
  }
});

// Guardar los cambios del producto editado
formEditar.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var errores = [];
  var primerCampo = null;

  function marcar(campo, mensaje) {
    campo.classList.add("is-invalid");
    errores.push(mensaje);
    if (primerCampo === null) {
      primerCampo = campo;
    }
  }

  editarNombre.classList.remove("is-invalid");
  editarPrecio.classList.remove("is-invalid");
  editarExistencias.classList.remove("is-invalid");
  editarDescripcion.classList.remove("is-invalid");

  // Nombre: de 3 a 60 caracteres, solo letras y espacios
  var nombreTexto = editarNombre.value.trim();
  if (nombreTexto.length < 3 || nombreTexto.length > 60) {
    marcar(editarNombre, "El nombre debe tener de 3 a 60 caracteres.");
  } else if (patronNombre.test(nombreTexto) === false) {
    marcar(editarNombre, "El nombre solo puede tener letras y espacios.");
  }

  // Precio: mayor a 0, máximo 100,000 y hasta 2 decimales
  var precioTexto = editarPrecio.value.trim();
  var precioNumero = Number(precioTexto);
  if (precioTexto === "" || isNaN(precioNumero)) {
    marcar(editarPrecio, "Escribe el precio (solo números).");
  } else if (precioNumero <= 0) {
    marcar(editarPrecio, "El precio debe ser mayor a 0.");
  } else if (precioNumero > 100000) {
    marcar(editarPrecio, "El precio máximo es $100,000.");
  } else if (patronPrecio.test(precioTexto) === false) {
    marcar(editarPrecio, "El precio puede tener hasta 2 decimales.");
  }

  // Existencias: número entero de 0 a 10,000
  var existenciasTexto = editarExistencias.value.trim();
  if (existenciasTexto === "" || patronEntero.test(existenciasTexto) === false) {
    marcar(editarExistencias, "Las existencias deben ser un número entero.");
  } else if (Number(existenciasTexto) > 10000) {
    marcar(editarExistencias, "Las existencias deben estar entre 0 y 10,000.");
  }

  // Descripción: de 10 a 200 caracteres
  var descripcionTexto = editarDescripcion.value.trim();
  if (patronDescripcion.test(descripcionTexto) === false) {
    marcar(editarDescripcion, "La descripción debe tener de 10 a 200 caracteres.");
  }

  if (errores.length > 0) {
    editarErrores.innerHTML = errores.join("<br />");
    editarErrores.classList.remove("d-none");
    primerCampo.focus();
    return;
  }

  // Todo correcto: se guarda en la base de datos
  enviar("php/editar_producto.php", {
    codigo: productoSeleccionado.codigo,
    nombre: nombreTexto,
    precio: precioNumero.toFixed(2),
    existencias: Number(existenciasTexto),
    descripcion: descripcionTexto,
  })
    .then(function (datos) {
      if (!datos.ok) {
        editarErrores.textContent = datos.mensaje;
        editarErrores.classList.remove("d-none");
        return;
      }
      modalEditar.hide();
      cargarInventario();
    })
    .catch(function () {
      mostrarAviso("No se pudieron guardar los cambios. Revisa que Apache y MySQL estén encendidos.");
    });
});

// Confirmar la eliminación del producto
document
  .getElementById("btnConfirmarEliminar")
  .addEventListener("click", function () {
    if (!productoSeleccionado) {
      return;
    }
    enviar("php/eliminar_producto.php", { codigo: productoSeleccionado.codigo })
      .then(function (datos) {
        modalEliminar.hide();
        if (!datos.ok) {
          mostrarAviso(datos.mensaje);
          return;
        }
        productoSeleccionado = null;
        cargarInventario();
      })
      .catch(function () {
        mostrarAviso("No se pudo eliminar el producto. Revisa que Apache y MySQL estén encendidos.");
      });
  });

cargarInventario();
