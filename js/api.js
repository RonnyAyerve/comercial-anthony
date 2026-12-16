// api.js - Único archivo JavaScript del sitio.
// Solo consume el archivo JSON de productos y la API de tipo de cambio (ExchangeRate-API).
// Se usa en: api.html

let productos = [];  // datos del archivo JSON
let tasas = {};      // datos de la API

// 1. Consumo del archivo JSON
fetch("data/productos.json")
  .then(respuesta => respuesta.json())
  .then(datos => {
    productos = datos.productos;
    mostrarPrecios();
  })
  .catch(error => console.log("Error al leer el JSON:", error));

// 2. Consumo de la API
fetch("https://open.er-api.com/v6/latest/USD")
  .then(respuesta => respuesta.json())
  .then(datos => {
    tasas = datos.rates;
    document.getElementById("estado-api").textContent = "Tipo de cambio actualizado: " + datos.time_last_update_utc.slice(0, 16);
    mostrarPrecios();
  })
  .catch(error => {
    console.log("Error con la API:", error);
    document.getElementById("estado-api").textContent = "No se pudo conectar con la API.";
  });

// 3. Muestra en la tabla los datos del JSON con el tipo de cambio de la API
function mostrarPrecios() {
  let moneda = document.getElementById("moneda").value;
  let tasa = tasas[moneda];
  if (!tasa || productos.length === 0) return;

  document.getElementById("titulo-moneda").textContent = "Precio (" + moneda + ")";
  let filas = "";
  productos.forEach(producto => {
    filas += `
      <tr>
        <td>${producto.nombre}</td>
        <td>$${producto.precio.toFixed(2)}</td>
        <td>${(producto.precio * tasa).toFixed(2)} ${moneda}</td>
      </tr>`;
  });
  document.getElementById("lista-precios").innerHTML = filas;
}
