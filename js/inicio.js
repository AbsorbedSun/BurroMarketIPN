// Página de inicio: contadores y carrusel de ofertas con datos de php/inicio.php

fetch("php/inicio.php")
  .then(function (respuesta) {
    return respuesta.json();
  })
  .then(function (datos) {
    if (!datos.ok) {
      mostrarAviso(datos.mensaje);
      return;
    }

    // Contadores
    document.getElementById("numProductos").textContent = datos.totalProductos;
    document.getElementById("numCategorias").textContent = datos.totalCategorias;
    document.getElementById("numOfertas").textContent = datos.totalOfertas;

    // Carrusel: un indicador y una diapositiva por cada oferta
    var indicadores = "";
    var diapositivas = "";

    for (var i = 0; i < datos.ofertas.length; i++) {
      var oferta = datos.ofertas[i];
      var activa = i === 0 ? " active" : "";
      var imagen = oferta.imagen ? oferta.imagen : "img/logo_tienda.svg";

      indicadores +=
        '<button type="button" data-bs-target="#carOfertas" data-bs-slide-to="' + i + '"' +
        (i === 0 ? ' class="active" aria-current="true"' : "") +
        ' aria-label="Oferta ' + (i + 1) + ": " + escaparHTML(oferta.nombre) + '"></button>';

      diapositivas +=
        '<div class="carousel-item' + activa + '">' +
        '<img src="' + escaparHTML(imagen) + '" class="d-block w-100" alt="' + escaparHTML(oferta.nombre) + '" />' +
        '<div class="carousel-caption">' +
        '<span class="badge rounded-pill etiqueta-oferta">Oferta -' + oferta.porcentaje + "%</span>" +
        "<h3>" + escaparHTML(oferta.nombre) + "</h3>" +
        '<p class="d-none d-sm-block mb-2">' + escaparHTML(oferta.descripcion) + "</p>" +
        '<p class="mb-0"><s class="precio-anterior">' + formatoDinero(oferta.precio) + "</s> " +
        '<span class="precio-oferta">' + formatoDinero(oferta.precioOferta) + "</span></p>" +
        "</div></div>";
    }

    document.getElementById("indicadoresOfertas").innerHTML = indicadores;
    document.getElementById("listaOfertas").innerHTML = diapositivas;

    // El carrusel se arranca otra vez porque las diapositivas llegaron después
    if (datos.ofertas.length > 0) {
      bootstrap.Carousel.getOrCreateInstance(document.getElementById("carOfertas")).cycle();
    }
  })
  .catch(function () {
    mostrarAviso("No se pudieron cargar los datos. Revisa que Apache y MySQL estén encendidos en XAMPP.");
  });
