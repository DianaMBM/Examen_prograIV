// ================== VARIABLES PRINCIPALES ==================
const tbodyOrdenes = document.getElementById("tbodyOrdenes"); // Tabla donde se listan las órdenes
const formOrden = document.getElementById("formOrden"); // Formulario de nueva orden
const modalOrden = new bootstrap.Modal(document.getElementById("modalOrden")); // Modal de crear orden
const detalleOrden = document.getElementById("detalleOrden"); // Tabla de detalle de productos/servicios dentro de la orden
const totalOrden = document.getElementById("totalOrden"); // Campo donde se muestra el total calculado

let clienteSeleccionado = null; // Se guarda el ID del cliente elegido

// ================== CLIENTES AUTOCOMPLETE ==================
const inputBuscarCliente = document.getElementById("inputBuscarCliente"); // Input de búsqueda
const sugerenciasCliente = document.getElementById("sugerenciasCliente"); // Lista de sugerencias
const hiddenCliente = document.getElementById("selectCliente"); // Input hidden para almacenar ID del cliente

if (inputBuscarCliente) {
  inputBuscarCliente.addEventListener("input", () => {
    const texto = inputBuscarCliente.value.trim();
    if (texto.length < 2) {
      sugerenciasCliente.innerHTML = ""; // Si hay menos de 2 letras, no busca
      return;
    }

    // Consulta a backend para traer clientes (listar)
    fetch("backend/clientes.php", {
      method: "POST",
      body: new URLSearchParams({ accion: "listar" })
    })
      .then(safeJSON)
      .then(data => {
        sugerenciasCliente.innerHTML = "";
        // Filtra clientes en frontend según texto ingresado
        data
          .filter(c =>
            (`${c.nombre} ${c.apellido}`).toLowerCase().includes(texto.toLowerCase())
          )
          .forEach(c => {
            // Crea un botón por cada coincidencia
            const item = document.createElement("button");
            item.type = "button";
            item.className = "list-group-item list-group-item-action";
            item.textContent = `${c.nombre} ${c.apellido}`;
            item.onclick = () => {
              // Al elegir un cliente se guarda en hidden y variable
              inputBuscarCliente.value = `${c.nombre} ${c.apellido}`;
              hiddenCliente.value = c.id;
              sugerenciasCliente.innerHTML = "";
              clienteSeleccionado = c.id;
            };
            sugerenciasCliente.appendChild(item);
          });
      });
  });
}

// ================== FUNCIONES AUXILIARES ==================
// Recalcula subtotales y total general de la orden
function recalcular() {
  let total = 0;
  detalleOrden.querySelectorAll("tr").forEach(tr => {
    const cantidad = parseInt(tr.querySelector(".cantidad").value) || 0;
    const precio = parseFloat(tr.querySelector(".cantidad").dataset.precio || 0);
    const subtotal = cantidad * precio;
    tr.querySelector(".subtotal").textContent = subtotal.toFixed(2);
    total += subtotal;
  });
  totalOrden.textContent = total.toFixed(2); // Se actualiza total en pantalla
}

// ================== AGREGAR FILA PRODUCTO ==================
document.getElementById("btnAgregarProducto").addEventListener("click", () => {
  fetch("backend/productos.php", {
    method: "POST",
    body: new URLSearchParams({ accion: "listar" })
  })
    .then(safeJSON)
    .then(productos => {
      if (productos.length === 0) return alert("No hay productos registrados.");

      const prod = productos[0]; // Toma primer producto por defecto
      const tr = document.createElement("tr");

      // Se arma la fila con un select de productos, cantidad, precio y subtotal
      tr.innerHTML = `
        <td>
          <select class="form-select select-item" data-tipo="producto">
            ${productos
              .map(p => `<option value="${p.id}" data-precio="${p.precio}">${p.nombre}</option>`)
              .join("")}
          </select>
        </td>
        <td><input type="number" class="form-control cantidad" value="1" min="1" data-precio="${prod.precio}"></td>
        <td class="precio">${parseFloat(prod.precio).toFixed(2)}</td>
        <td class="subtotal">${parseFloat(prod.precio).toFixed(2)}</td>
        <td><button type="button" class="btn btn-sm btn-danger btnEliminar">X</button></td>
      `;

      detalleOrden.appendChild(tr);
      recalcular(); // Recalcula al agregar
    });
});

// ================== AGREGAR FILA SERVICIO ==================
document.getElementById("btnAgregarServicio").addEventListener("click", () => {
  fetch("backend/servicios.php", {
    method: "POST",
    body: new URLSearchParams({ accion: "listar" })
  })
    .then(safeJSON)
    .then(servicios => {
      if (servicios.length === 0) return alert("No hay servicios registrados.");

      const srv = servicios[0]; // Primer servicio por defecto
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>
          <select class="form-select select-item" data-tipo="servicio">
            ${servicios
              .map(s => `<option value="${s.id}" data-precio="${s.precio}">${s.titulo}</option>`)
              .join("")}
          </select>
        </td>
        <td><input type="number" class="form-control cantidad" value="1" min="1" data-precio="${srv.precio}"></td>
        <td class="precio">${parseFloat(srv.precio).toFixed(2)}</td>
        <td class="subtotal">${parseFloat(srv.precio).toFixed(2)}</td>
        <td><button type="button" class="btn btn-sm btn-danger btnEliminar">X</button></td>
      `;

      detalleOrden.appendChild(tr);
      recalcular();
    });
});

// Cambio de producto/servicio seleccionado
detalleOrden.addEventListener("change", (e) => {
  if (e.target.classList.contains("select-item")) {
    const option = e.target.selectedOptions[0];
    const precio = parseFloat(option.dataset.precio);
    const tr = e.target.closest("tr");
    const cantidadInput = tr.querySelector(".cantidad");
    cantidadInput.dataset.precio = precio;
    tr.querySelector(".precio").textContent = precio.toFixed(2);
    recalcular();
  }
});

// Cambio en cantidad
detalleOrden.addEventListener("input", (e) => {
  if (e.target.classList.contains("cantidad")) {
    recalcular();
  }
});

// Eliminar fila
detalleOrden.addEventListener("click", (e) => {
  if (e.target.classList.contains("btnEliminar")) {
    e.target.closest("tr").remove();
    recalcular();
  }
});

// ================== GUARDAR ORDEN ==================
formOrden.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!clienteSeleccionado) {
    alert("Selecciona un cliente.");
    return;
  }

  const tipo_venta = document.getElementById("selectTipoVenta").value;
  const total = parseFloat(totalOrden.textContent);

  // Armar array de items con producto/servicio, precio, cantidad y subtotal
  let items = [];
  detalleOrden.querySelectorAll("tr").forEach(tr => {
    const select = tr.querySelector(".select-item");
    const id = select.value;
    const tipo = select.dataset.tipo;
    const precio = parseFloat(select.selectedOptions[0].dataset.precio);
    const cantidad = parseInt(tr.querySelector(".cantidad").value);
    const subtotal = cantidad * precio;

    items.push({ tipo, id, precio, cantidad, subtotal });
  });

  // Envío al backend para guardar la orden
  fetch("backend/ordenes.php", {
    method: "POST",
    body: new URLSearchParams({
      accion: "agregar",
      id_cliente: clienteSeleccionado,
      tipo_venta,
      total,
      items: JSON.stringify(items)
    })
  })
    .then(safeJSON)
    .then(data => {
      if (data.status === "ok") {
        modalOrden.hide();
        formOrden.reset();
        detalleOrden.innerHTML = "";
        totalOrden.textContent = "0.00";
        cargarOrdenes(); // Refresca la tabla de órdenes
      } else {
        alert("Error al guardar orden: " + data.mensaje);
      }
    });
});

// ================== LISTAR ÓRDENES ==================
function cargarOrdenes() {
  fetch("backend/ordenes.php", { method: "POST", body: new URLSearchParams({ accion: "listar" }) })
    .then(safeJSON)
    .then(data => {
      tbodyOrdenes.innerHTML = "";
      data.forEach(o => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${o.id}</td>
          <td>${o.cliente}</td>
          <td>${o.fecha}</td>
          <td>${o.tipo_venta}</td>
          <td>Q ${parseFloat(o.monto_total).toFixed(2)}</td>
          <td>
            <button class="btn btn-sm btn-danger btnEliminarOrden" data-id="${o.id}">Eliminar</button>
          </td>
        `;
        tbodyOrdenes.appendChild(tr);
      });
    });
}

// ================== ELIMINAR ORDEN ==================
tbodyOrdenes.addEventListener("click", (e) => {
  if (e.target.classList.contains("btnEliminarOrden")) {
    const id = e.target.dataset.id;
    if (!confirm("¿Seguro que deseas eliminar esta orden?")) return;

    fetch("backend/ordenes.php", {
      method: "POST",
      body: new URLSearchParams({ accion: "eliminar", id })
    })
      .then(safeJSON)
      .then(data => {
        if (data.status === "ok") {
          cargarOrdenes();
        } else {
          alert("Error al eliminar: " + data.mensaje);
        }
      });
  }
});

// ================== INICIALIZAR ==================
cargarOrdenes(); // Al cargar la página, se listan las órdenes
