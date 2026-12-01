// Catálogo: carga los productos de php/catalogo.php, crea las tarjetas
// y permite buscar por texto y filtrar por categoría.

document.addEventListener("DOMContentLoaded", () => {
  const formBusqueda = document.getElementById("form-busqueda");
  const inputBusqueda = document.getElementById("q");
  const selectCategoria = document.getElementById("cat");
  const btnLimpiar = document.getElementById("btn-limpiar");
  const contadorTexto = document.getElementById("contadorProductos");
  const lista = document.getElementById("listaProductos");
  const modalDetalle = new bootstrap.Modal(
    document.getElementById("detalleProducto"),
  );

  let productos = []; // datos que llegaron de la base

  // Quita acentos al buscar
  const normalizar = (texto) =>
    texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // Solo letras, números, espacios y vocales acentuadas
  function tieneCaracteresValidos(texto) {
    return /^[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ ]*$/.test(texto);
  }

  // Texto y color del estado según las existencias
  function estadoProducto(producto) {
    if (producto.existencias === 0) {
      return { texto: "Agotado", clase: "b-rojo" };
    }
    if (producto.existencias <= producto.stockMinimo) {
      return { texto: "Bajo", clase: "b-naranja" };
    }
    return { texto: "Disponible", clase: "b-verde" };
  }

  // Precio normal o, si hay oferta, tachado + precio de oferta
  function htmlPrecio(producto) {
    if (producto.porcentaje > 0) {
      return (
        `<s class="muted small">${formatoDinero(producto.precio)}</s> ` +
        formatoDinero(producto.precioOferta)
      );
    }
    return formatoDinero(producto.precio);
  }

  // Crea la tarjeta de un producto
  function htmlTarjeta(producto, posicion) {
    const estado = estadoProducto(producto);
    const nombre = escaparHTML(producto.nombre);

    let oferta = "";
    if (producto.porcentaje > 0) {
      oferta = `<span class="badge rounded-pill badge-of">Oferta -${producto.porcentaje}%</span>`;
    }

    // Imagen del producto o, si no tiene, el ícono de su categoría
    let foto = `<img class="foto" src="${escaparHTML(producto.imagen)}" alt="${nombre}" />`;
    if (!producto.imagen) {
      foto =
        `<div class="foto ph c-${producto.prefijo}" role="img" aria-label="${nombre}">` +
        `<img class="icono" src="${escaparHTML(producto.icono)}" alt="" /></div>`;
    }

    return `
      <div class="col-sm-6 col-lg-4 col-xl-3" data-posicion="${posicion}">
        <article class="card prod h-100">
          ${oferta}
          <div class="card-body d-flex flex-column">
            ${foto}
            <h2 class="card-title">${nombre}</h2>
            <p class="card-text muted small mb-1">${escaparHTML(producto.categoria)}</p>
            <p class="precio mb-2">${htmlPrecio(producto)}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <button class="btn btn-out btn-sm" type="button">Ver más</button>
              <span class="badge rounded-pill ${estado.clase}">${estado.texto}</span>
            </div>
          </div>
        </article>
      </div>`;
  }

  // Llena y abre la ventana con la descripción completa
  function abrirDetalle(producto) {
    const estado = estadoProducto(producto);
    let precio = formatoDinero(producto.precio);
    if (producto.porcentaje > 0) {
      precio = formatoDinero(producto.precioOferta);
    }
    document.getElementById("detalleTitulo").textContent = producto.nombre;
    document.getElementById("detalleMeta").textContent =
      `${producto.codigo} · ${producto.categoria}`;
    document.getElementById("detalleDescripcion").textContent =
      producto.descripcion;
    document.getElementById("detallePrecio").innerHTML =
      `<b class="fs-5">${precio}</b> · ${estado.texto}`;
    modalDetalle.show();
  }

  // Filtra las tarjetas según el texto y la categoría elegidos.
  // Devuelve cuántos productos quedaron visibles.
  function filtrarCatalogo() {
    const textoBuscado = normalizar(inputBusqueda.value.trim());
    const categoriaElegida = selectCategoria.value;
    const tarjetas = lista.children;
    let visibles = 0;

    for (let i = 0; i < tarjetas.length; i++) {
      const producto = productos[tarjetas[i].dataset.posicion];
      const coincideCat =
        categoriaElegida === "" || producto.prefijo === categoriaElegida;
      const coincideTexto =
        textoBuscado === "" ||
        normalizar(producto.nombre).includes(textoBuscado) ||
        normalizar(producto.categoria).includes(textoBuscado);

      if (coincideCat && coincideTexto) {
        tarjetas[i].classList.remove("d-none");
        visibles++;
      } else {
        tarjetas[i].classList.add("d-none");
      }
    }

    contadorTexto.textContent =
      visibles === 1
        ? "1 producto"
        : visibles === 0
          ? "No se encontraron productos con esos filtros"
          : `${visibles} productos`;

    return visibles;
  }

  // La búsqueda se hace solo al presionar "Buscar"
  formBusqueda.addEventListener("submit", (e) => {
    e.preventDefault();

    const texto = inputBusqueda.value.trim();

    if (texto.length === 1) {
      mostrarAviso("Escribe al menos 2 caracteres.");
    } else if (texto.length > 50) {
      mostrarAviso("Máximo 50 caracteres.");
    } else if (!tieneCaracteresValidos(texto)) {
      mostrarAviso("No se permiten caracteres especiales.");
    } else {
      const visibles = filtrarCatalogo();

      // Muestra en pantalla lo que escribió el usuario
      if (texto !== "") {
        contadorTexto.textContent += ` · Búsqueda: "${texto}"`;
      }

      if (visibles === 0) {
        mostrarAviso("No se encontraron productos con ese criterio.", "info");
      }
    }
  });

  // Botón Limpiar: borra el texto y la categoría y muestra todos los productos
  btnLimpiar.addEventListener("click", () => {
    inputBusqueda.value = "";
    selectCategoria.value = "";
    filtrarCatalogo();
  });

  // Abrir el detalle al hacer clic en cualquier parte de la tarjeta
  lista.addEventListener("click", (e) => {
    const columna = e.target.closest("[data-posicion]");
    if (columna) {
      abrirDetalle(productos[columna.dataset.posicion]);
    }
  });

  // Cargar los productos desde la base de datos
  fetch("php/catalogo.php")
    .then((respuesta) => respuesta.json())
    .then((datos) => {
      if (!datos.ok) {
        contadorTexto.textContent = datos.mensaje;
        return;
      }
      productos = datos.productos;

      let html = "";
      for (let i = 0; i < productos.length; i++) {
        html += htmlTarjeta(productos[i], i);
      }
      lista.innerHTML = html;

      // Si la imagen de un producto no se encuentra, se muestra el ícono de su categoría
      const fotos = lista.querySelectorAll("img.foto");
      for (let i = 0; i < fotos.length; i++) {
        fotos[i].addEventListener("error", function () {
          const producto = productos[this.closest("[data-posicion]").dataset.posicion];
          this.outerHTML =
            `<div class="foto ph c-${producto.prefijo}" role="img" aria-label="${escaparHTML(producto.nombre)}">` +
            `<img class="icono" src="${escaparHTML(producto.icono)}" alt="" /></div>`;
        });
      }

      const tarjetas = lista.querySelectorAll(".card.prod");
      for (let i = 0; i < tarjetas.length; i++) {
        tarjetas[i].style.cursor = "pointer";
      }

      // Filtros que llegan por la URL (por ejemplo desde el inicio): ?cat=ELE&q=...
      const params = new URLSearchParams(window.location.search);
      if (params.has("cat")) {
        selectCategoria.value = params.get("cat").toUpperCase();
      }
      if (params.has("q")) {
        inputBusqueda.value = params.get("q");
      }
      filtrarCatalogo();
    })
    .catch(() => {
      contadorTexto.textContent =
        "No se pudieron cargar los productos. Revisa que Apache y MySQL estén encendidos en XAMPP.";
    });
});
