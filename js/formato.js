// Funciones pequeñas que usan varias páginas

// Convierte 1234.5 en "$1,234.50"
function formatoDinero(numero) {
  return (
    "$" +
    Number(numero).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

// Cambia los caracteres especiales del texto que viene de la base de datos
// para que se muestre como texto y no se interprete como HTML
function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
