// Se limita todo a los elementos dentro de #vista-reportes
const rootRpt       = document.getElementById("vista-reportes");
const formFiltros   = rootRpt.querySelector("#formFiltros");   // Formulario de filtros
const tbodyReportes = rootRpt.querySelector("#tbodyReportes"); // Tabla donde se muestran los reportes
const btnLimpiar    = rootRpt.querySelector("#btnLimpiar");    // Botón para limpiar filtros
const filtroCliente = rootRpt.querySelector("#filtroCliente"); // Input de cliente con autocompletado

// Se asegura de manejar respuestas que no sean JSON válidas
const parseJSON = (res) => res.text().then(txt => {
  try { return JSON.parse(txt); }
  catch (e) {
    console.error("Respuesta NO JSON del servidor:", txt);
    throw new Error("Servidor no devolvió JSON válido");
  }
});

// ==== Render tabla ====
// Muestra los reportes en la tabla o un mensaje si está vacía
function renderReportes(data) {
  tbodyReportes.innerHTML = "";
  if (!Array.isArray(data) || data.length === 0) {
    tbodyReportes.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No hay resultados</td></tr>`;
    return;
  }
  data.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.id_orden}</td>
      <td>${r.cliente}</td>
      <td>${r.tipo_venta}</td>
      <td>${r.fecha}</td>
      <td>Q ${parseFloat(r.monto_total).toFixed(2)}</td>
    `;
    tbodyReportes.appendChild(tr);
  });
}

// ==== Cargar reportes ====
// Llama al backend con filtros opcionales y refresca la tabla
function cargarReportes(filtros = {}) {
  fetch("backend/reportes.php", {
    method: "POST",
    body: new URLSearchParams(filtros)
  })
    .then(parseJSON)
    .then(renderReportes)
    .catch(err => console.error("Error al cargar reportes:", err));
}

// ==== Aplicar filtros ====
// Cuando se envía el form, arma un objeto de filtros y recarga reportes
formFiltros.addEventListener("submit", e => {
  e.preventDefault();
  const filtros = {
    cliente:     filtroCliente.value.trim(),
    fechaInicio: rootRpt.querySelector("#filtroFechaInicio").value,
    fechaFin:    rootRpt.querySelector("#filtroFechaFin").value,
    tipo_venta:  rootRpt.querySelector("#filtroTipoVenta").value
  };
  cargarReportes(filtros);
});

// ==== Limpiar ====
// Restaura el form y carga todos los reportes
btnLimpiar.addEventListener("click", () => {
  formFiltros.reset();
  cargarReportes(); // sin filtros: muestra todas
});

// ==== Autocompletado de cliente (solo en Reportes) ====
// Crea contenedor de sugerencias justo debajo del input
const sugerencias = document.createElement("div");
sugerencias.className = "list-group position-absolute w-100";
sugerencias.style.zIndex = "1000";
filtroCliente.parentNode.appendChild(sugerencias);

let timeout;
// Busca clientes a partir de 2 letras (con retraso de 300ms para evitar spam)
filtroCliente.addEventListener("input", () => {
  clearTimeout(timeout);
  const texto = filtroCliente.value.trim();
  if (texto.length < 2) {
    sugerencias.innerHTML = "";
    return;
  }
  timeout = setTimeout(async () => {
    try {
      // Consulta backend/reportes.php?buscarCliente=...
      const res = await fetch("backend/reportes.php?buscarCliente=" + encodeURIComponent(texto));
      const data = await res.json();
      sugerencias.innerHTML = "";
      // Pinta cada cliente como botón en lista
      data.forEach(c => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "list-group-item list-group-item-action";
        item.textContent = `${c.nombre} ${c.apellido} (${c.correo})`;
        item.addEventListener("click", () => {
          filtroCliente.value = `${c.nombre} ${c.apellido}`;
          sugerencias.innerHTML = ""; // limpia sugerencias al elegir
        });
        sugerencias.appendChild(item);
      });
    } catch (err) {
      console.error("Error en autocompletar cliente:", err);
    }
  }, 300);
});

// ==== Carga inicial (todas) ====
// Al iniciar la vista, muestra todos los reportes
cargarReportes();
