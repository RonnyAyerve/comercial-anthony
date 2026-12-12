// productos.js - Carga los productos de la tienda desde el archivo data/productos.json
// Se usa en: index.html, hogar.html, libreria.html y promociones.html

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

// Agrupa los productos de una sección por categoría (Cocina, Electrodomésticos, Cuadernos...)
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

// Consumo del archivo JSON
fetch("data/productos.json?v=6")
  .then(respuesta => respuesta.json())
  .then(datos => {
    let productos = datos.productos;

    // Página de Artículos de Hogar
    let listaHogar = document.getElementById("lista-hogar");
    if (listaHogar) {
      listaHogar.innerHTML = mostrarPorCategoria(productos, "hogar");
    }

    // Página de Artículos de Librería
    let listaLibreria = document.getElementById("lista-libreria");
    if (listaLibreria) {
      listaLibreria.innerHTML = mostrarPorCategoria(productos, "libreria");
    }

    // Página de Promociones: solo productos con descuento
    let listaOfertas = document.getElementById("lista-ofertas");
    if (listaOfertas) {
      let html = "";
      productos.forEach(producto => {
        if (producto.precioAntes) {
          html += crearTarjeta(producto);
        }
      });
      listaOfertas.innerHTML = html;
    }

    // Página de Inicio: algunos productos destacados
    let listaDestacados = document.getElementById("lista-destacados");
    if (listaDestacados) {
      let destacados = ["Cuadernos universitarios", "Combo colores Pelikan + Norma", "Juego de ollas antiadherentes", "Plancha a vapor Oster"];
      let html = "";
      productos.forEach(producto => {
        if (destacados.includes(producto.nombre)) {
          html += crearTarjeta(producto);
        }
      });
      listaDestacados.innerHTML = html;
    }
  })
  .catch(error => {
    console.log("Error al cargar productos:", error);
    alert("No se pudieron cargar los productos. Abre la página con Live Server.");
  });
