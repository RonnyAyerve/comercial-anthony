// opiniones.js - Carga las opiniones de los clientes desde data/opiniones.json
// Se usa en: opiniones.html

fetch("data/opiniones.json")
  .then(respuesta => respuesta.json())
  .then(opiniones => {
    let html = "";
    opiniones.forEach(opinion => {
      let estrellas = "★".repeat(opinion.estrellas) + "☆".repeat(5 - opinion.estrellas);
      html += `
        <div class="opinion">
          <img src="${opinion.foto}" alt="Foto de ${opinion.nombre}">
          <h4>${opinion.nombre}</h4>
          <div class="estrellas">${estrellas}</div>
          <p>"${opinion.comentario}"</p>
        </div>
      `;
    });
    document.getElementById("lista-opiniones").innerHTML = html;
  })
  .catch(error => console.log("Error al cargar opiniones:", error));
