// Validación del formulario «Registrar producto»
// 1) «Registrar»: valida y muestra los datos en una ventana (todavía no se guardan)
// 2) «Aceptar»: los guarda en la base (php/registrar_producto.php)
// 3) «Modificar»: cierra la ventana y deja los datos en el formulario para corregirlos

var formulario = document.getElementById("formRegistroProducto");
var categoria = document.getElementById("categoria");
var codigo = document.getElementById("codigo");
var nombre = document.getElementById("nombre");
var precio = document.getElementById("precio");
var existencias = document.getElementById("existencias");
var descripcion = document.getElementById("descripcion");
var imagen = document.getElementById("imagen");

var alerta = document.getElementById("alertaValidacion");
var contador = document.getElementById("contadorDescripcion");
var modalRegistro = new bootstrap.Modal(
  document.getElementById("modalRegistro"),
);
var pasoConfirmar = document.getElementById("pasoConfirmar");
var pasoGuardado = document.getElementById("pasoGuardado");
var botonAceptar = document.getElementById("btnAceptar");

/* Expresiones regulares */
var patronCategoria = /^(ROP|PAP|ELE|LAB|ACC)$/; // una de las 5 categorías
var patronCodigo = /^(ROP|PAP|ELE|LAB|ACC)[0-9]{3}$/; // prefijo + 3 dígitos
var patronNombre = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]+$/; // solo letras y espacios
var patronPrecio = /^([0-9]+(\.[0-9]{1,2})?|\.[0-9]{1,2})$/; // hasta 2 decimales
var patronEntero = /^[0-9]+$/; // solo dígitos
var patronDescripcion = /^[\s\S]{10,200}$/; // de 10 a 200 caracteres
var patronImagen = /\.(jpg|jpeg|png|webp)$/i; // extensiones permitidas

var campos = [
  categoria,
  codigo,
  nombre,
  precio,
  existencias,
  descripcion,
  imagen,
];
var errores = [];
var primerCampoConError = null;

// Guarda el mensaje y marca el campo en rojo
function error(campo, mensaje) {
  campo.classList.add("is-invalid");
  errores.push(mensaje);
  if (primerCampoConError === null) {
    primerCampoConError = campo;
  }
}

// Contador de caracteres de la descripción (se actualiza al escribir)
descripcion.addEventListener("input", function () {
  contador.textContent = descripcion.value.length + " / 200";
});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // la validación se hace aquí, en el navegador

  // Limpiar lo que quedó de un intento anterior
  errores = [];
  primerCampoConError = null;
  for (var i = 0; i < campos.length; i++) {
    campos[i].classList.remove("is-invalid");
  }
  alerta.className = "alert alert-danger py-2 px-3 small mt-3 mb-0 d-none";

  // Categoría: debe elegirse una opción
  if (patronCategoria.test(categoria.value) === false) {
    error(categoria, "Elige una categoría.");
  }

  // Código: prefijo + 3 dígitos, coincide con la categoría y no se repite
  var codigoTexto = codigo.value.trim().toUpperCase();
  if (codigoTexto === "") {
    error(codigo, "Escribe el código del producto.");
  } else if (patronCodigo.test(codigoTexto) === false) {
    error(
      codigo,
      "El código debe llevar el prefijo ROP, PAP, ELE, LAB o ACC y 3 dígitos (ej. PAP005).",
    );
  } else if (
    categoria.value !== "" &&
    codigoTexto.indexOf(categoria.value) !== 0
  ) {
    error(
      codigo,
      "El prefijo del código debe coincidir con la categoría elegida.",
    );
  }
  // Que el código no esté repetido lo revisa php/registrar_producto.php

  // Nombre: de 3 a 60 caracteres, solo letras y espacios
  var nombreTexto = nombre.value.trim();
  if (nombreTexto.length < 3 || nombreTexto.length > 60) {
    error(nombre, "El nombre debe tener de 3 a 60 caracteres.");
  } else if (patronNombre.test(nombreTexto) === false) {
    error(nombre, "El nombre solo puede tener letras y espacios.");
  }

  // Precio: mayor a 0, máximo 100,000 y hasta 2 decimales
  var precioTexto = precio.value.trim();
  var precioNumero = Number(precioTexto);
  if (precioTexto === "" || isNaN(precioNumero)) {
    error(precio, "Escribe el precio (solo números).");
  } else if (precioNumero <= 0) {
    error(precio, "El precio debe ser mayor a 0.");
  } else if (precioNumero > 100000) {
    error(precio, "El precio máximo es $100,000.");
  } else if (patronPrecio.test(precioTexto) === false) {
    error(precio, "El precio puede tener hasta 2 decimales (ej. 99.50).");
  }

  // Existencias: número entero de 0 a 10,000
  var existenciasTexto = existencias.value.trim();
  if (existenciasTexto === "") {
    error(existencias, "Escribe las existencias (solo números).");
  } else if (patronEntero.test(existenciasTexto) === false) {
    error(
      existencias,
      "Las existencias deben ser un número entero, sin decimales ni signos.",
    );
  } else if (Number(existenciasTexto) > 10000) {
    error(existencias, "Las existencias deben estar entre 0 y 10,000.");
  }

  // Descripción: de 10 a 200 caracteres
  var descripcionTexto = descripcion.value.trim();
  if (patronDescripcion.test(descripcionTexto) === false) {
    error(descripcion, "La descripción debe tener de 10 a 200 caracteres.");
  }

  // Imagen: JPG, PNG o WEBP de máximo 2 MB
  var archivo = imagen.files[0];
  if (!archivo) {
    error(imagen, "Selecciona una imagen del producto.");
  } else if (patronImagen.test(archivo.name) === false) {
    error(imagen, "La imagen debe ser JPG, PNG o WEBP.");
  } else if (archivo.size > 2 * 1024 * 1024) {
    error(imagen, "La imagen no debe pesar más de 2 MB.");
  }

  // Si hay errores: se avisan, el formulario no se guarda y el cursor va al primero
  if (errores.length > 0) {
    mostrarAviso("Por favor corrige lo siguiente:\n- " + errores.join("\n- "), "error", function () {
      primerCampoConError.focus();
    });
    return;
  }

  // Todo correcto: se muestran TODOS los datos para revisarlos (todavía no se guardan)
  document.getElementById("confUsuario").textContent =
    document.getElementById("usuarioActual").textContent;
  document.getElementById("confCodigo").textContent = codigoTexto;
  document.getElementById("confNombre").textContent = nombreTexto;
  document.getElementById("confCategoria").textContent =
    categoria.options[categoria.selectedIndex].text;
  document.getElementById("confPrecio").textContent =
    "$" + precioNumero.toFixed(2);
  document.getElementById("confExistencias").textContent =
    Number(existenciasTexto);
  document.getElementById("confDescripcion").textContent = descripcionTexto;
  document.getElementById("confImagen").textContent = archivo.name; // solo el nombre

  pasoConfirmar.classList.remove("d-none");
  pasoGuardado.classList.add("d-none");
  modalRegistro.show();
});

// «Modificar»: se cierra la ventana; los datos siguen escritos en el formulario
document.getElementById("btnModificar").addEventListener("click", function () {
  modalRegistro.hide();
  codigo.focus();
});

// «Aceptar»: hasta ahora se guarda el producto en la base de datos
botonAceptar.addEventListener("click", function () {
  botonAceptar.disabled = true;

  fetch("php/registrar_producto.php", {
    method: "POST",
    body: new FormData(formulario),
  })
    .then(function (respuesta) {
      return respuesta.json();
    })
    .then(function (datos) {
      botonAceptar.disabled = false;

      if (!datos.ok) {
        // Error de la base (por ejemplo, código repetido): se regresa al formulario
        modalRegistro.hide();
        codigo.classList.add("is-invalid");
        mostrarAviso(datos.mensaje, "error", function () {
          codigo.focus();
        });
        return;
      }

      // Guardado: mensaje de confirmación y formulario limpio para registrar otro
      pasoConfirmar.classList.add("d-none");
      pasoGuardado.classList.remove("d-none");
      formulario.reset();
    })
    .catch(function () {
      botonAceptar.disabled = false;
      mostrarAviso("No se pudo conectar con el servidor. Revisa que Apache y MySQL estén encendidos en XAMPP.");
    });
});

// «Limpiar»: además de borrar los campos quita las marcas rojas y el contador
formulario.addEventListener("reset", function () {
  for (var i = 0; i < campos.length; i++) {
    campos[i].classList.remove("is-invalid");
  }
  alerta.classList.add("d-none");
  contador.textContent = "0 / 200";
});
