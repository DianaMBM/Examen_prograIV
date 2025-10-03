const cardsProductos = document.getElementById("cardsProductos"); // Contenedor de cards de productos
const formProducto = document.getElementById("formProducto"); // Formulario para agregar/editar
const modalProducto = new bootstrap.Modal(document.getElementById("modalProducto")); // Modal de producto
const formEliminarProducto = document.getElementById("formEliminarProducto"); // Formulario de confirmación de eliminar
const modalEliminarProducto = new bootstrap.Modal(document.getElementById("modalEliminarProducto")); // Modal de eliminar producto

let productoIdEliminar = null; // Guarda el id del producto a eliminar temporalmente

// ===== Listar productos =====
function cargarProductos() {
  fetch("backend/productos.php", { method: "POST", body: toParams({ accion: "listar" }) })
    .then(safeJSON)
    .then(data => {
      cardsProductos.innerHTML = "";

      // Si no hay productos, muestra mensaje
      if (!Array.isArray(data) || data.length === 0) {
        cardsProductos.innerHTML = `<p class="text-muted text-center">No hay productos registrados.</p>`;
        return;
      }

      // Genera una card para cada producto
      data.forEach(p => {
        const col = document.createElement("div");
        col.className = "col-md-4 mb-4";
        col.innerHTML = `
          <div class="card h-100 shadow-sm">
            <div class="card-body text-center">
              <h5 class="card-title">${p.nombre}</h5>
              <h6 class="card-subtitle mb-3 text-primary fw-bold">Q ${p.precio}</h6>
              <p class="card-text">${p.descripcion}</p>
              <div class="d-flex justify-content-center gap-2">
                <!-- Botón de editar (guarda datos en dataset para reutilizarlos) -->
                <button class="btn btn-outline-secondary btn-sm btn-edit"
                  data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}" data-descripcion="${p.descripcion}">
                  Editar
                </button>
                <!-- Botón de eliminar -->
                <button class="btn btn-outline-danger btn-sm btn-delete" data-id="${p.id}">
                  Eliminar
                </button>
              </div>
            </div>
          </div>`;
        cardsProductos.appendChild(col);
      });
    })
    .catch(err => console.error("Error al listar productos:", err));
}

// ===== Delegación de eventos (editar/eliminar) =====
cardsProductos.addEventListener("click", (e) => {
  const btn = e.target.closest("button"); // Detecta el botón presionado dentro de cards
  if (!btn) return;
  const id = btn.dataset.id;

  // Editar producto
  if (btn.classList.contains("btn-edit")) {
    document.getElementById("productoId").value = id;
    document.getElementById("inputNombreProducto").value = btn.dataset.nombre;
    document.getElementById("inputPrecioProducto").value = btn.dataset.precio;
    document.getElementById("inputDescripcionProducto").value = btn.dataset.descripcion;
    modalProducto.show(); // Abre modal con datos cargados
  }

  // Eliminar producto
  if (btn.classList.contains("btn-delete")) {
    productoIdEliminar = id;
    document.getElementById("eliminarProductoId").value = id;
    modalEliminarProducto.show(); // Abre modal de confirmación
  }
});

// ===== Guardar producto (agregar/editar) =====
formProducto.addEventListener("submit", e => {
  e.preventDefault();

  const id = document.getElementById("productoId").value.trim();
  const nombre = document.getElementById("inputNombreProducto").value.trim();
  const precio = document.getElementById("inputPrecioProducto").value.trim();
  const descripcion = document.getElementById("inputDescripcionProducto").value.trim();
  const accion = id ? "editar" : "agregar"; // Si hay id => editar, si no => agregar

  if (!nombre || !precio || !descripcion) {
    alert("Completa todos los campos.");
    return;
  }

  // Enviar datos al backend
  fetch("backend/productos.php", {
    method: "POST",
    body: toParams({ accion, id, nombre, precio, descripcion })
  })
    .then(safeJSON)
    .then(data => {
      if (data.status === "ok") {
        formProducto.reset(); // Limpia formulario
        document.getElementById("productoId").value = "";
        modalProducto.hide();
        cargarProductos(); // Refresca lista
      } else {
        console.error("Error guardar:", data);
        alert("Error al guardar producto: " + (data.mensaje || "Desconocido"));
      }
    })
    .catch(err => { 
      console.error("Fallo guardar:", err); 
      alert("Error al guardar. Revisa consola.");
    });
});

// ===== Eliminar producto =====
formEliminarProducto.addEventListener("submit", e => {
  e.preventDefault();
  if (!productoIdEliminar) return;

  fetch("backend/productos.php", {
    method: "POST",
    body: toParams({ accion: "eliminar", id: productoIdEliminar })
  })
    .then(safeJSON)
    .then(data => {
      if (data.status === "ok") {
        modalEliminarProducto.hide();
        cargarProductos(); // Refresca la lista después de eliminar
        productoIdEliminar = null;
      } else {
        alert("Error al eliminar producto: " + (data.mensaje || "Desconocido"));
      }
    })
    .catch(err => { console.error("Fallo eliminar:", err); });
});

// ===== Inicializar =====
cargarProductos(); // Al cargar la página, lista los productos
