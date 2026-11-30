
(() => {
  "use strict";

  const tbody = document.getElementById("facturasTbody");

  if (!tbody) return;

  const API = "/api/facturas";

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[caracter]));
  }

  function formatoFecha(valor) {
    if (!valor) return "—";

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {
      return escapar(valor);
    }

    return fecha.toLocaleDateString("es-ES");
  }

  function formatoEuros(valor) {
    return Number(valor || 0).toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR"
    });
  }

  function claseEstado(estado) {
    const normalizado = String(estado || "").toLowerCase();

    if (normalizado.includes("cobrad") || normalizado.includes("pagad")) {
      return "badge--success";
    }

    if (normalizado.includes("venc")) {
      return "badge--danger";
    }

    return "badge--warning";
  }

  function mostrarMensaje(mensaje) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10">${escapar(mensaje)}</td>
      </tr>
    `;
  }

  function renderizarFacturas(facturas) {
    if (!facturas.length) {
      mostrarMensaje("No hay facturas registradas en Oracle.");
      return;
    }

    tbody.innerHTML = facturas.map(factura => `
      <tr>
        <td><label class="check"><input type="checkbox"></label></td>
        <td class="is-primary is-strong">
          #${escapar(factura.numero)}
        </td>
        <td class="is-strong">
          ${escapar(factura.cliente)}
        </td>
        <td>${formatoFecha(factura.fecha_emision)}</td>
        <td>${formatoFecha(factura.fecha_vencimiento)}</td>
        <td>${formatoEuros(factura.base_imponible)}</td>
        <td>${formatoEuros(factura.total_iva)}</td>
        <td class="is-strong">${formatoEuros(factura.total_factura)}</td>
        <td>
          <span class="badge ${claseEstado(factura.estado)}">
            ${escapar(factura.estado)}
          </span>
        </td>
        <td>—</td>
      </tr>
    `).join("");
  }

  async function cargarFacturas() {
    mostrarMensaje("Consultando facturas en Oracle...");

    try {
      const respuesta = await fetch(API, {
        cache: "no-store"
      });

      const datos = await respuesta.json();

      if (!respuesta.ok || datos.status !== "ok") {
        throw new Error(datos.message || "Error consultando facturas");
      }

      renderizarFacturas(datos.facturas || []);

    } catch (error) {
      console.error("Error cargando facturas:", error);
      mostrarMensaje("No se pudieron cargar las facturas de Oracle.");
    }
  }

  cargarFacturas();
})();
