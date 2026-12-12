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

// Consumo del archivo JSON de productos
fetch("data/productos.json")
  .then(respuesta => respuesta.json())
  .then(datos => {
    let hogar = "";
    let libreria = "";
    let ofertas = "";

    datos.productos.forEach(producto => {
      if (producto.seccion === "hogar") {
        hogar += crearTarjeta(producto);
      } else {
        libreria += crearTarjeta(producto);
      }
      if (producto.precioAntes) {
        ofertas += crearTarjeta(producto);
      }
    });

    document.getElementById("lista-hogar").innerHTML = hogar;
    document.getElementById("lista-libreria").innerHTML = libreria;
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
