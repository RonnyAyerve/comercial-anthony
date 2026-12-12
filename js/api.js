// api.js - Consumo de la API pública ExchangeRate-API (tipo de cambio del dólar)
// Se usa en: api.html

let tasas = {};      // tipos de cambio que devuelve la API
let productos = [];  // productos de la tienda (desde el JSON)

// 1. Consumo de la API de tipo de cambio
fetch("https://open.er-api.com/v6/latest/USD")
  .then(respuesta => respuesta.json())
  .then(datos => {
    tasas = datos.rates;
    document.getElementById("estado-api").textContent =
      "Tipo de cambio actualizado: " + datos.time_last_update_utc.slice(0, 16);
    mostrarPrecios();
  })
  .catch(error => {
    console.log("Error con la API:", error);
    document.getElementById("estado-api").textContent = "No se pudo conectar con la API. Revisa tu conexión a internet.";
  });

// 2. Lectura de los productos desde el archivo JSON
fetch("data/productos.json?v=6")
  .then(respuesta => respuesta.json())
  .then(datos => {
    productos = datos.productos;
    mostrarPrecios();
  });

// 3. Muestra los precios convertidos a la moneda elegida
function mostrarPrecios() {
  let moneda = document.getElementById("moneda").value;
  let tasa = tasas[moneda];
  if (!tasa || productos.length === 0) {
    return; // todavía no llegan los datos
  }

  // Calculadora
  let monto = Number(document.getElementById("monto").value);
  document.getElementById("resultado").textContent =
    "= " + (monto * tasa).toLocaleString("es-EC", { maximumFractionDigits: 2 }) + " " + moneda;

  // Tabla de productos
  document.getElementById("titulo-moneda").textContent = "Precio (" + moneda + ")";
  let html = "";
  productos.forEach(producto => {
    let convertido = producto.precio * tasa;
    html += `
      <tr>
        <td>${producto.nombre}</td>
        <td>$${producto.precio.toFixed(2)}</td>
        <td>${convertido.toLocaleString("es-EC", { maximumFractionDigits: 2 })} ${moneda}</td>
      </tr>
    `;
  });
  document.getElementById("lista-precios").innerHTML = html;
}
