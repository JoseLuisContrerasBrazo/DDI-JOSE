
/**
 * Netherwave ERP
 * Gestión de clientes conectada con Oracle mediante Express.
 * No modifica la gestión de productos, facturas ni el dashboard.
 */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const API = "/api/clientes";

  const tbody = document.querySelector("table tbody");
  const subtitle = document.querySelector(".page__subtitle");
  const newButton = document.querySelector("#btnAbrirModalCliente");

  if (!tbody || !location.pathname.endsWith("clientes.html")) {
    return;
  }

  let clientes = [];
  let cargando = false;

  const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  function notificar(mensaje, tipo = "success") {
    let region = document.querySelector(".nw-toast-region");

    if (!region) {
      region = document.createElement("div");
      region.className = "nw-toast-region";
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }

    const item = document.createElement("div");
    item.className = `nw-toast nw-toast--${tipo}`;

    const texto = document.createElement("span");
    texto.textContent = mensaje;

    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.textContent = "Cerrar";
    cerrar.addEventListener("click", () => item.remove());

    item.append(texto, cerrar);
    region.appendChild(item);

    setTimeout(() => item.remove(), 4500);
  }

  async function peticion(url, opciones = {}) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: {
        ...(opciones.body
          ? { "Content-Type": "application/json" }
          : {}),
        ...opciones.headers
      }
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
      throw new Error(
        datos.error ||
        datos.message ||
        `Error HTTP ${respuesta.status}`
      );
    }

    return datos;
  }

  function normalizar(cliente) {
    return {
      id: Number(cliente.cliente_id),
      nombre: cliente.razon_social || "",
      cif: cliente.cif_nif || "",
      email: cliente.email || "",
      telefono: cliente.telefono || "",
      direccion: cliente.direccion || "",
      sector: cliente.sector || "",
      estado: cliente.estado || "ACTIVO"
    };
  }

  async function cargarClientes() {
    if (cargando) return;

    cargando = true;
    tbody.innerHTML =
      '<tr><td colspan="7">Consultando clientes en Oracle...</td></tr>';

    try {
      const resultado = await peticion(API);

      clientes = (resultado.clientes || []).map(normalizar);

      renderClientes();

    } catch (error) {
      console.error("[Netherwave clientes]", error);

      tbody.innerHTML =
        `<tr><td colspan="7">No se pudieron cargar los clientes: ${esc(error.message)}</td></tr>`;

      notificar("Error al consultar los clientes de Oracle.", "error");

    } finally {
      cargando = false;
    }
  }

  function renderClientes() {
    tbody.innerHTML = clientes.map(cliente => {
      const estado = String(cliente.estado).toUpperCase();
      const activo = estado === "ACTIVO";

      return `
        <tr>
          <td>
            <div class="client">
              <div>
                <p class="client__name">${esc(cliente.nombre)}</p>
              </div>
            </div>
          </td>

          <td>${esc(cliente.cif || "—")}</td>

          <td>${esc(cliente.email || "—")}</td>

          <td>${esc(cliente.telefono || "—")}</td>

          <td>${esc(cliente.sector || "—")}</td>

          <td>
            <span class="badge ${activo ? "badge--success" : "badge--warning"}">
              ${esc(cliente.estado)}
            </span>
          </td>

          <td>
            <div class="table__actions">
              <button
                type="button"
                class="btn btn--ghost"
                data-oracle-view="${cliente.id}">
                Ver
              </button>

              <button
                type="button"
                class="btn btn--ghost"
                data-oracle-edit="${cliente.id}">
                Editar
              </button>

              <button
                type="button"
                class="btn btn--danger"
                data-oracle-delete="${cliente.id}">
                Eliminar
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("") ||
      '<tr><td colspan="7">No hay clientes registrados en Oracle.</td></tr>';

    if (subtitle) {
      subtitle.textContent =
        `${clientes.length} clientes registrados | Oracle conectado`;
    }
  }

  // Modal propio para clientes.
  // No utiliza el formulario antiguo de localStorage.

  const modal = document.createElement("div");

  modal.id = "oracleClienteModal";
  modal.className = "nw-modal";
  modal.hidden = true;

  modal.innerHTML = `
    <div class="nw-modal__backdrop" data-oracle-close></div>

    <section
      class="nw-modal__dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oracleClienteTitle">

      <header>
        <h2 id="oracleClienteTitle">Nuevo cliente</h2>

        <button
          type="button"
          class="btn btn--ghost"
          data-oracle-close
          aria-label="Cerrar">
          ✕
        </button>
      </header>

      <form id="oracleClienteForm">

        <div class="nw-modal__fields">

          <label class="nw-field">
            Razón social
            <input
              name="razon_social"
              type="text"
              maxlength="150"
              required>
          </label>

          <label class="nw-field">
            CIF / NIF
            <input
              name="cif_nif"
              type="text"
              maxlength="20">
          </label>

          <label class="nw-field">
            Correo electrónico
            <input
              name="email"
              type="email"
              maxlength="150">
          </label>

          <label class="nw-field">
            Teléfono
            <input
              name="telefono"
              type="tel"
              maxlength="20">
          </label>

          <label class="nw-field">
            Dirección
            <input
              name="direccion"
              type="text"
              maxlength="250">
          </label>

          <label class="nw-field">
            Sector
            <input
              name="sector"
              type="text"
              maxlength="100">
          </label>

          <label class="nw-field">
            Estado
            <select name="estado" required>
              <option value="ACTIVO">Activo</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </label>

        </div>

        <footer>
          <button
            type="button"
            class="btn btn--ghost"
            data-oracle-close>
            Cancelar
          </button>

          <button
            type="submit"
            class="btn btn--primary"
            id="oracleClienteSave">
            Guardar cliente
          </button>
        </footer>

      </form>
    </section>
  `;

  document.body.appendChild(modal);

  const form = document.querySelector("#oracleClienteForm");
  const titulo = document.querySelector("#oracleClienteTitle");
  const guardar = document.querySelector("#oracleClienteSave");

  let clienteEditando = null;
  let soloLectura = false;

  function cerrarModal() {
    modal.hidden = true;
    clienteEditando = null;
    soloLectura = false;
  }

  function abrirModal(cliente = null, lectura = false) {
    form.reset();

    clienteEditando = cliente ? cliente.id : null;
    soloLectura = lectura;

    titulo.textContent = lectura
      ? "Ficha del cliente"
      : cliente
        ? "Editar cliente"
        : "Nuevo cliente";

    guardar.textContent = cliente
      ? "Guardar cambios"
      : "Guardar cliente";

    const campos = [
      "razon_social",
      "cif_nif",
      "email",
      "telefono",
      "direccion",
      "sector",
      "estado"
    ];

    if (cliente) {
      form.elements.razon_social.value = cliente.nombre;
      form.elements.cif_nif.value = cliente.cif;
      form.elements.email.value = cliente.email;
      form.elements.telefono.value = cliente.telefono;
      form.elements.direccion.value = cliente.direccion;
      form.elements.sector.value = cliente.sector;
      form.elements.estado.value = cliente.estado;
    } else {
      form.elements.estado.value = "ACTIVO";
    }

    campos.forEach(campo => {
      form.elements[campo].disabled = lectura;
    });

    guardar.hidden = lectura;
    modal.hidden = false;

    if (!lectura) {
      form.elements.razon_social.focus();
    }
  }

  modal.querySelectorAll("[data-oracle-close]").forEach(boton => {
    boton.addEventListener("click", cerrarModal);
  });

  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && !modal.hidden) {
      cerrarModal();
    }
  });

  // Crear cliente desde Oracle.

  async function crearCliente(datos) {
    await peticion(API, {
      method: "POST",
      body: JSON.stringify(datos)
    });

    notificar("Cliente creado correctamente.");
    await cargarClientes();
  }

  // Actualizar cliente en Oracle.

  async function actualizarCliente(id, datos) {
    await peticion(`${API}/${id}`, {
      method: "PUT",
      body: JSON.stringify(datos)
    });

    notificar("Cliente actualizado correctamente.");
    await cargarClientes();
  }

  // Eliminar cliente de Oracle.

  async function eliminarCliente(cliente) {
    const confirmar = confirm(
      `¿Seguro que quieres eliminar a "${cliente.nombre}"?`
    );

    if (!confirmar) return;

    try {
      await peticion(`${API}/${cliente.id}`, {
        method: "DELETE"
      });

      notificar("Cliente eliminado correctamente.");
      await cargarClientes();

    } catch (error) {
      console.error("[Netherwave eliminar cliente]", error);
      notificar(error.message, "error");
    }
  }

  // Guardar el formulario.

  form.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (soloLectura) return;

    const datos = Object.fromEntries(
      new FormData(form).entries()
    );

    datos.razon_social = datos.razon_social.trim();
    datos.estado = datos.estado.trim();

    guardar.disabled = true;

    try {
      if (clienteEditando !== null) {
        await actualizarCliente(clienteEditando, datos);
      } else {
        await crearCliente(datos);
      }

      cerrarModal();

    } catch (error) {
      console.error("[Netherwave guardar cliente]", error);
      notificar(error.message, "error");

    } finally {
      guardar.disabled = false;
    }
  });

  // Interceptar acciones de clientes antes que el app.js antiguo.
  // Así evitamos que se modifiquen los datos de localStorage.

  document.addEventListener("click", evento => {
    const botonNuevo = evento.target.closest("#btnAbrirModalCliente");

    if (botonNuevo) {
      evento.preventDefault();
      evento.stopImmediatePropagation();
      abrirModal();
      return;
    }

    const ver = evento.target.closest("[data-oracle-view]");
    const editar = evento.target.closest("[data-oracle-edit]");
    const eliminar = evento.target.closest("[data-oracle-delete]");

    const boton = ver || editar || eliminar;

    if (boton) {
      evento.preventDefault();
      evento.stopImmediatePropagation();

      const id = Number(
        ver?.dataset.oracleView ||
        editar?.dataset.oracleEdit ||
        eliminar?.dataset.oracleDelete
      );

      const cliente = clientes.find(item => item.id === id);

      if (!cliente) return;

      if (ver) {
        abrirModal(cliente, true);
      } else if (editar) {
        abrirModal(cliente, false);
      } else {
        eliminarCliente(cliente);
      }

      return;
    }

    // Exportación CSV de los datos reales de Oracle.

    const exportar = evento.target.closest('[data-export="clientes"]');

    if (exportar) {
      evento.preventDefault();
      evento.stopImmediatePropagation();
      exportarCSV();
    }
  }, true);

  function exportarCSV() {
    if (!clientes.length) {
      alert("No hay clientes para exportar.");
      return;
    }

    const columnas = [
      ["ID", "id"],
      ["Razon social", "nombre"],
      ["CIF/NIF", "cif"],
      ["Email", "email"],
      ["Telefono", "telefono"],
      ["Direccion", "direccion"],
      ["Sector", "sector"],
      ["Estado", "estado"]
    ];

    const filas = [
      columnas.map(columna => columna[0]).join(";"),
      ...clientes.map(cliente =>
        columnas.map(([, campo]) =>
          `"${String(cliente[campo] ?? "").replace(/"/g, '""')}"`
        ).join(";")
      )
    ];

    const contenido = "\uFEFF" + filas.join("\r\n");
    const blob = new Blob([contenido], {
      type: "text/csv;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = "netherwave-clientes.csv";
    enlace.click();

    URL.revokeObjectURL(url);

    notificar("Exportación de clientes preparada.");
  }

  // Cargar los clientes reales al entrar en la pantalla.

  cargarClientes();
});
