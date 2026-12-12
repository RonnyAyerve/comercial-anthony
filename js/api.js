// api.js - Consumo de la API pública Nager.Date (feriados de Ecuador)
// Se usa en: api.html

function cargarFeriados(anio) {
  document.getElementById("estado-api").textContent = "Cargando feriados desde la API...";
  document.getElementById("lista-feriados").innerHTML = "";

  fetch("https://date.nager.at/api/v3/PublicHolidays/" + anio + "/EC")
    .then(respuesta => respuesta.json())
    .then(feriados => {
      let hoy = new Date();
      let html = "";

      feriados.forEach(feriado => {
        let fecha = new Date(feriado.date + "T12:00:00");
        let fechaTexto = fecha.toLocaleDateString("es-EC", { weekday: "long", day: "numeric", month: "long" });
        let estado = fecha < hoy ? "Ya pasó" : "Próximo";

        html += `
          <tr class="${fecha < hoy ? "pasado" : ""}">
            <td>${fechaTexto}</td>
            <td>${feriado.localName}</td>
            <td>${estado}</td>
          </tr>
        `;
      });

      document.getElementById("estado-api").textContent = feriados.length + " feriados en Ecuador para el año " + anio + ".";
      document.getElementById("lista-feriados").innerHTML = html;
    })
    .catch(error => {
      console.log("Error con la API:", error);
      document.getElementById("estado-api").textContent = "No se pudo conectar con la API. Revisa tu conexión a internet.";
    });
}

// Al abrir la página se cargan los feriados del año actual
cargarFeriados(new Date().getFullYear());
