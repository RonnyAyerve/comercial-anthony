// Comercial Anthony - carga de productos y opiniones desde archivos JSON

// Crea el HTML de una tarjeta de producto
function crearTarjeta(producto) {
  let precioAntes = "";
  if (producto.precioAntes) {
    precioAntes = `<span class="precio-antes">$${producto.precioAntes.toFixed(2)}</span>`;
  }

  let mensaje = "Hola, quisiera información sobre: " + producto.nombre;
  let enlace = "https://wa.me/593984563591?text=" + encodeURIComponent(mensaje);

  return `
    <div class="tarjeta">
      <img src="${producto.imagen}" alt="${producto.nombre}">
      <h4>${producto.nombre}</h4>
      <p>${producto.descripcion}</p>
      <div class="precio">$${producto.precio.toFixed(2)} ${precioAntes}</div>
      <a href="${enlace}" target="_blank">Consultar</a>
    </div>
  `;
}

// Agrupa los productos de una sección por categoría (Cocina, Aseo, Cuadernos...)
function mostrarPorCategoria(productos, seccion) {
  let categorias = [];
  productos.forEach(producto => {
    if (producto.seccion === seccion && !categorias.includes(producto.categoria)) {
      categorias.push(producto.categoria);
    }
  });

  let html = "";
  categorias.forEach(categoria => {
    html += `<h3 class="subtitulo">${categoria}</h3><div class="productos">`;
    productos.forEach(producto => {
      if (producto.seccion === seccion && producto.categoria === categoria) {
        html += crearTarjeta(producto);
      }
    });
    html += "</div>";
  });
  return html;
}

// Consumo del archivo JSON de productos
fetch("data/productos.json")
  .then(respuesta => respuesta.json())
  .then(datos => {
    document.getElementById("lista-hogar").innerHTML = mostrarPorCategoria(datos.productos, "hogar");
    document.getElementById("lista-libreria").innerHTML = mostrarPorCategoria(datos.productos, "libreria");

    let ofertas = "";
    datos.productos.forEach(producto => {
      if (producto.precioAntes) {
        ofertas += crearTarjeta(producto);
      }
    });
    document.getElementById("lista-ofertas").innerHTML = ofertas;
  })
  .catch(error => {
    console.log("Error al cargar productos:", error);
    document.getElementById("lista-hogar").innerHTML = "<p>No se pudieron cargar los productos. Abre la página con Live Server.</p>";
  });

// Consumo del archivo JSON de opiniones
fetch("data/opiniones.json")
  .then(respuesta => respuesta.json())
  .then(opiniones => {
    let html = "";
    opiniones.forEach(opinion => {
      html += `
        <div class="opinion">
          <img src="${opinion.foto}" alt="Foto de ${opinion.nombre}">
          <h4>${opinion.nombre}</h4>
          <div class="estrellas">${"★".repeat(opinion.estrellas)}${"☆".repeat(5 - opinion.estrellas)}</div>
          <p>"${opinion.comentario}"</p>
        </div>
      `;
    });
    document.getElementById("lista-opiniones").innerHTML = html;
  })
  .catch(error => console.log("Error al cargar opiniones:", error));

// Consumo de la API pública DummyJSON (productos de cocina y hogar)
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
            <img src="${producto.thumbnail}" alt="${producto.title}">
            <h4>${producto.title}</h4>
            <p>Marca: ${producto.brand || "Genérica"}</p>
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
