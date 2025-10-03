
const tbody = document.getElementById("tbodyClientes");  // Donde se pintan los clientes en la tabla
const formCliente = document.getElementById("formCliente"); // Formulario de agregar/editar
const modalCliente = new bootstrap.Modal(document.getElementById("modalCliente")); // Modal para formulario
const formEliminar = document.getElementById("formEliminarCliente"); // Formulario de confirmación de eliminación
const modalEliminar = new bootstrap.Modal(document.getElementById("modalEliminarCliente")); // Modal de confirmación

let clienteIdEliminar = null; // ID temporal para saber qué cliente se quiere eliminar

// Convierte un objeto en URLSearchParams (ideal para enviar en fetch como POST)
const toParams = (o) => new URLSearchParams(o);

// Valida si la respuesta del servidor es JSON 
function safeJSON(res) {
  return res.text().then((txt) => {
    try {
      return JSON.parse(txt);
    } catch (e) {
      console.error("Respuesta NO JSON del servidor:", txt);
      throw new Error("Servidor no devolvió JSON");
    }
  });
}

// -------- Listar ----------
// Carga la lista de clientes desde backend/clientes.php
function cargarClientes() {
  fetch("backend/clientes.php", {
    method: "POST",
    body: toParams({ accion: "listar" }), // Acción listar
  })
    .then(safeJSON)
    .then((data) => {
      tbody.innerHTML = ""; // Limpia la tabla antes de pintarla

      data.forEach((c) => {
        const id = String(c.id);

        const tr = document.createElement("tr");
        // Guardamos datos del cliente en atributos del <tr> para usarlos luego
        tr.dataset.id = id;
        tr.dataset.nombre = c.nombre ?? "";
        tr.dataset.apellido = c.apellido ?? "";
        tr.dataset.celular = c.celular ?? "";
        tr.dataset.correo = c.correo ?? "";
        tr.dataset.direccion = c.direccion ?? "";

        // Se visualiza la fila en la tabla
        tr.innerHTML = `
        <td>${c.nombre}</td>
        <td>${c.apellido}</td>
        <td>${c.celular}</td>
        <td>${c.correo}</td>
        <td>${c.direccion}</td>
        <td>
          <button class="btn btn-sm btn-warning" onclick="editarCliente(${c.id_cliente})">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${c.id_cliente})">Eliminar</button>
        </td>
        <td>
          <button class="btn btn-sm btn-info" onclick="verHistorial(${c.id_cliente})">
            Ver Historial
          </button>
        </td>`;
      });
    })
    .catch((err) => {
      console.error("Error al listar:", err);
      alert("No se pudieron cargar los clientes (ver consola).");
    });
}

// -------- Delegación ----------
// Detecta clics dentro del tbody para abrir modales de editar o eliminar
tbody.addEventListener("click", (e) => {
  const tr = e.target.closest("tr");
  if (!tr) return;

  // Editar
  if (e.target.closest(".btn-edit")) {
    document.getElementById("clienteId").value = tr.dataset.id;
    document.getElementById("inputNombre").value = tr.dataset.nombre;
    document.getElementById("inputApellido").value = tr.dataset.apellido;
    document.getElementById("inputCelular").value = tr.dataset.celular;
    document.getElementById("inputCorreo").value = tr.dataset.correo;
    document.getElementById("inputDireccion").value = tr.dataset.direccion;
    modalCliente.show();
    return;
  }

  // Eliminar
  if (e.target.closest(".btn-delete")) {
    clienteIdEliminar = tr.dataset.id;
    document.getElementById("eliminarClienteId").value = clienteIdEliminar;
    modalEliminar.show();
    return;
  }
});

// -------- Guardar ----------
// Maneja agregar/editar cliente
formCliente.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = document.getElementById("clienteId").value.trim();
  const nombre = document.getElementById("inputNombre").value.trim();
  const apellido = document.getElementById("inputApellido").value.trim();
  const celular = document.getElementById("inputCelular").value.trim();
  const correo = document.getElementById("inputCorreo").value.trim();
  const direccion = document.getElementById("inputDireccion").value.trim();

  if (!nombre || !apellido || !celular || !correo || !direccion) {
    alert("Todos los campos son obligatorios.");
    return;
  }

  const accion = id ? "editar" : "agregar"; // Si hay id = editar, sino agregar

  fetch("backend/clientes.php", {
    method: "POST",
    body: toParams({
      accion,
      id,
      nombre,
      apellido,
      celular,
      correo,
      direccion,
    }),
  })
    .then(safeJSON)
    .then((data) => {
      if (data.status === "ok") {
        formCliente.reset();
        document.getElementById("clienteId").value = "";
        modalCliente.hide();
        cargarClientes(); // Refresca lista
      } else {
        console.error("Error en guardar:", data);
        alert("No se pudo guardar: " + (data.mensaje || "Error desconocido"));
      }
    })
    .catch((err) => {
      console.error("Fallo guardar:", err);
      alert("Error al guardar (revisa consola).");
    });
});

// -------- Eliminar ----------
// Maneja confirmación de eliminación
formEliminar.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!clienteIdEliminar) return;

  fetch("backend/clientes.php", {
    method: "POST",
    body: toParams({ accion: "eliminar", id: clienteIdEliminar }),
  })
    .then(safeJSON)
    .then((data) => {
      if (data.status === "ok") {
        // Elimina la fila directamente del DOM
        const fila = tbody.querySelector(`tr[data-id="${CSS.escape(clienteIdEliminar)}"]`);
        if (fila) fila.remove();
        modalEliminar.hide();
        clienteIdEliminar = null;
      } else {
        console.error("Error eliminar:", data);
        alert("No se pudo eliminar: " + (data.mensaje || "Error desconocido"));
      }
    })
    .catch((err) => {
      console.error("Fallo eliminar:", err);
      alert("Error al eliminar (revisa consola).");
    });
});

// -------- Init ----------
// Carga inicial de clientes al abrir la página
cargarClientes();
