const cardsServicios = document.getElementById("cardsServicios"); // Contenedor donde se renderizan las cards
const formServicio = document.getElementById("formServicio"); // Formulario de agregar/editar servicio
const modalServicio = new bootstrap.Modal(document.getElementById("modalServicio")); // Modal para formulario
const formEliminarServicio = document.getElementById("formEliminarServicio"); // Formulario de confirmación de eliminar
const modalEliminarServicio = new bootstrap.Modal(document.getElementById("modalEliminarServicio")); // Modal de eliminar servicio

let servicioIdEliminar = null; // ID temporal para eliminar servicio

// ===== Listar servicios =====
function cargarServicios() {
  fetch("backend/servicios.php", { method: "POST", body: toParams({ accion: "listar" }) })
    .then(safeJSON)
    .then(data => {
      cardsServicios.innerHTML = "";

      // Si no hay servicios, muestra mensaje vacío
      if (!Array.isArray(data) || data.length === 0) {
        cardsServicios.innerHTML = `<p class="text-muted text-center">No hay servicios registrados.</p>`;
        return;
      }

      // Recorre los servicios y los visual como cards
      data.forEach(s => {
        const col = document.createElement("div");
        col.className = "col-md-4 mb-4";
        col.innerHTML = `
          <div class="card h-100 shadow-sm">
            <div class="card-body text-center">
              <h5 class="card-title">${s.titulo}</h5>
              <h6 class="card-subtitle mb-3 text-primary fw-bold">Q ${s.precio}</h6>
              <p class="card-text">${s.descripcion}</p>
              <div class="d-flex justify-content-center gap-2">
                <!-- Botón de editar: los datos se guardan en dataset -->
                <button class="btn btn-outline-secondary btn-sm btn-edit"
                  data-id="${s.id}" data-titulo="${s.titulo}" data-precio="${s.precio}" data-descripcion="${s.descripcion}">
                  Editar
                </button>
                <!-- Botón de eliminar -->
                <button class="btn btn-outline-danger btn-sm btn-delete" data-id="${s.id}">
                  Eliminar
                </button>
              </div>
            </div>
          </div>`;
        cardsServicios.appendChild(col);
      });
    })
    .catch(err => console.error("Error al listar servicios:", err));
}

// ===== Delegación de eventos =====
// Maneja clicks en botones de editar y eliminar
cardsServicios.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;   
  const id = btn.dataset.id;

  // Editar servicio -> abre modal con valores cargados
  if (btn.classList.contains("btn-edit")) {
    document.getElementById("servicioId").value = id;
    document.getElementById("inputTitulo").value = btn.dataset.titulo;
    document.getElementById("inputPrecio").value = btn.dataset.precio;
    document.getElementById("inputDescripcion").value = btn.dataset.descripcion;
    modalServicio.show();
  }

  // Eliminar servicio -> abre modal de confirmación
  if (btn.classList.contains("btn-delete")) {
    servicioIdEliminar = id;
    document.getElementById("eliminarServicioId").value = id;
    modalEliminarServicio.show();
  }
});

// ===== Guardar servicio (Agregar/Editar) =====
formServicio.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("servicioId").value.trim();
  const titulo = document.getElementById("inputTitulo").value.trim();
  const precio = document.getElementById("inputPrecio").value.trim();
  const descripcion = document.getElementById("inputDescripcion").value.trim();

  // Validación simple
  if (!titulo || !precio || !descripcion) { 
    alert("Completa todos los campos."); 
    return; 
  }

  const accion = id ? "editar" : "agregar"; // Si hay id, edita; si no, agrega

  // Llamada al backend
  fetch("backend/servicios.php", { 
    method: "POST", 
    body: toParams({ accion, id, titulo, precio, descripcion }) 
  })
    .then(safeJSON)
    .then(data => {
      if (data.status === "ok") {
        formServicio.reset(); // Limpia form
        document.getElementById("servicioId").value = "";
        modalServicio.hide();
        cargarServicios(); // Refresca lista
      } else {
        alert("Error al guardar: " + (data.mensaje || "Desconocido"));
      }
    })
    .catch(err => {
      console.error("Fallo guardar:", err);
      alert("Error al guardar. Revisa consola.");
    });
});

// ===== Eliminar servicio =====
formEliminarServicio.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!servicioIdEliminar) return;

  // Enviar petición de eliminar al backend
  fetch("backend/servicios.php", { 
    method: "POST", 
    body: toParams({ accion: "eliminar", id: servicioIdEliminar }) 
  })
    .then(safeJSON)
    .then(data => {
      if (data.status === "ok") {
        modalEliminarServicio.hide();
        cargarServicios(); // Refresca lista
        servicioIdEliminar = null; // Limpia variable
      } else {
        alert("Error al eliminar: " + (data.mensaje || "Desconocido"));
      }
    })
    .catch(err => {
      console.error("Fallo eliminar:", err);
      alert("Error al eliminar. Revisa consola.");
    });
});

// ===== Inicializar =====
cargarServicios(); // Cuando se carga la página, lista todos los servicios
