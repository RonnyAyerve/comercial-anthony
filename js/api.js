// api.js - Consumo de la API pública DummyJSON (productos de cocina y hogar)
// Se usa en: api.html

function cargarApi(categoria) {
  document.getElementById("estado-api").textContent = "Cargando productos desde la API...";
  document.getElementById("lista-api").innerHTML = "";

  fetch("https://dummyjson.com/products/category/" + categoria)
    .then(respuesta => respuesta.json())
    .then(datos => {
      let html = "";
      datos.products.forEach(producto => {
        html += `
          <div class="tarjeta">
            <h4>${producto.title}</h4>
            <p>Marca: ${producto.brand || "Genérica"}</p>
            <p>Calificación: ${producto.rating} ★ · Stock: ${producto.stock}</p>
            <div class="precio">$${producto.price.toFixed(2)}</div>
          </div>
        `;
      });
      document.getElementById("estado-api").textContent = datos.products.length + " productos encontrados en la API.";
      document.getElementById("lista-api").innerHTML = html;
    })
    .catch(error => {
      console.log("Error con la API:", error);
      document.getElementById("estado-api").textContent = "No se pudo conectar con la API. Revisa tu conexión a internet.";
    });
}

// Al abrir la página se cargan los accesorios de cocina
cargarApi("kitchen-accessories");
