// Panel (dashboard): indicadores, existencias bajas y últimos productos
// registrados con datos de php/panel.php

fetch("php/panel.php", { cache: "no-store" })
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

    // Indicadores
    document.getElementById("totalProductos").textContent = datos.totalProductos;
    document.getElementById("valorInventario").textContent = formatoDinero(datos.valorInventario);
    document.getElementById("totalBajas").textContent = datos.totalBajas;
    document.getElementById("verTodasBajas").textContent = datos.totalBajas;

    // Tabla de existencias bajas
    var filas = "";
    for (var i = 0; i < datos.bajas.length; i++) {
      var baja = datos.bajas[i];
      filas +=
        "<tr>" +
        "<td>" + escaparHTML(baja.nombre) + "</td>" +
        "<td>" + baja.codigo + "</td>" +
        '<td class="text-end"><span class="badge rounded-2 b-rojo fs-6 px-3 py-2">' +
        baja.existencias + " pzas</span></td>" +
        "</tr>";
    }
    if (datos.bajas.length === 0) {
      filas = '<tr><td colspan="3" class="muted">No hay productos con existencias bajas.</td></tr>';
    }
    document.getElementById("tablaBajas").innerHTML = filas;

    // Últimos cinco productos registrados
    filas = "";
    for (var j = 0; j < datos.ultimos.length; j++) {
      var producto = datos.ultimos[j];
      filas +=
        "<tr>" +
        "<td>" + escaparHTML(producto.nombre) + "</td>" +
        "<td>" + escaparHTML(producto.categoria) + "</td>" +
        "<td>" + formatoDinero(producto.precio) + "</td>" +
        "<td>" + producto.existencias + " pzas</td>" +
        "</tr>";
    }
    document.getElementById("tablaUltimos").innerHTML = filas;
  })
  .catch(function () {
    mostrarAviso("No se pudieron cargar los datos del panel. Revisa que Apache y MySQL estén encendidos en XAMPP.");
  });
