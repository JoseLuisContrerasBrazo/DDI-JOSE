
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  if (!location.pathname.endsWith("productos.html")) return;

  const API = "/api/productos";
  const tbody = document.querySelector("#productosTabla");
  const stats = document.querySelectorAll(".stats .stat");

  let productos = [];

  const API_CATEGORIAS = "/api/categorias";

  let categorias = [];

  const money = value =>
    new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR"
    }).format(Number(value) || 0);


  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });


    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || "Error en la operación");
    }

    return data;
  }

  function actualizarEstadisticas() {
    if (stats.length < 3) return;

    const stockCritico = productos.filter(p =>
      Number(p.stock_actual) > 0 && Number(p.stock_actual) < 5
    ).length;

    const valorInventario = productos.reduce((total, p) =>
      total + Number(p.precio_venta) * Number(p.stock_actual), 0
    );

    stats[0].querySelector(".stat__value").innerHTML =
      `${productos.length} <span class="stat__unit">SKUs registrados</span>`;

    stats[1].querySelector(".stat__value").innerHTML =
      `${stockCritico} <span class="stat__unit">productos</span>`;

    stats[2].querySelector(".stat__value").textContent =
      money(valorInventario);
  }

  function renderizarProductos() {
    if (!tbody) return;

    actualizarEstadisticas();

    if (productos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">No hay productos registrados en Oracle.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = productos.map(p => {
      const stock = Number(p.stock_actual);
      const categoria = p.categoria_nombre || p.categoria_id || "Sin categoría";

      return `
        <tr>
          <td class="is-primary is-strong">
            ${escapeHTML(p.referencia)}
          </td>

          <td>
            <div class="product">
              <div>
                <p class="product__name">
                  ${escapeHTML(p.nombre)}
                </p>
                <p class="product__specs">
                  ${escapeHTML(p.descripcion || "")}
                </p>
              </div>
            </div>
          </td>

          <td>
            <span class="tag">${escapeHTML(categoria)}</span>
          </td>

          <td class="is-strong">
            ${money(p.precio_venta)}
          </td>

          <td class="${stock > 0 && stock < 5 ? "is-danger" : "is-strong"}">
            ${stock} uds
          </td>

          <td>
            <div class="table__actions">
              <button
                type="button"
                class="btn btn--ghost"
                data-product-edit="${p.producto_id}">
                Editar
              </button>

              <button
                type="button"
                class="btn btn--danger"
                data-product-delete="${p.producto_id}">
                Eliminar
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  async function cargarProductos() {
    try {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">Cargando productos desde Oracle...</td>
        </tr>
      `;

      const data = await request(API);
      productos = data.productos || [];

      renderizarProductos();
    } catch (error) {
      console.error("Error cargando productos:", error);

      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            No se pudieron cargar los productos: ${escapeHTML(error.message)}
          </td>
        </tr>
      `;
    }
  }

  // Modal independiente para no interferir con el modal de app.js.
  const modal = document.createElement("div");
  modal.className = "nw-modal";
  modal.hidden = true;

  modal.innerHTML = `
    <div class="nw-modal__backdrop" data-product-close></div>

    <section class="nw-modal__dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="productModalTitle">

      <header>
        <h2 id="productModalTitle">Producto</h2>
        <button type="button" class="btn btn--ghost"
          data-product-close aria-label="Cerrar">✕</button>
      </header>

      <form id="productOracleForm">
        <div class="nw-modal__fields">

          <label class="nw-field">
            Referencia
            <input name="referencia" required maxlength="50">
          </label>

          <label class="nw-field">
            Nombre del producto
            <input name="nombre" required maxlength="150">
          </label>

          <label class="nw-field">
            Descripción
            <input name="descripcion" maxlength="500">
          </label>

          <label class="nw-field">
            Categoría
            <select name="categoria_id">
              <option value="">Sin categoría</option>
            </select>
          </label>

          <label class="nw-field">
            Precio de venta (€)
            <input name="precio_venta" type="number"
              min="0" step="0.01" required>
          </label>

          <label class="nw-field">
            Stock disponible
            <input name="stock_actual" type="number"
              min="0" step="1" required>
          </label>

          <label class="nw-field">
            Imagen (nombre o ruta)
            <input name="imagen" maxlength="255">
          </label>

          <label class="nw-field">
            Estado
            <select name="estado" required>
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </label>

        </div>

        <footer>
          <button type="button" class="btn btn--ghost"
            data-product-close>Cancelar</button>

          <button type="submit" class="btn btn--primary"
            id="productOracleSave">Guardar</button>
        </footer>
      </form>
    </section>
  `;

  document.body.append(modal);

  const form = modal.querySelector("#productOracleForm");

  const selectorCategoria = form.elements.categoria_id;

async function cargarCategorias() {
  try {
    const data = await request(API_CATEGORIAS);

    categorias = data.categorias || [];

    selectorCategoria.innerHTML = `
      <option value="">Sin categoría</option>
      ${categorias.map(categoria => `
        <option value="${categoria.categoria_id}">
          ${escapeHTML(categoria.nombre)}
        </option>
      `).join("")}
    `;
  } catch (error) {
    console.error("Error cargando categorías:", error);

    selectorCategoria.innerHTML = `
      <option value="">No se pudieron cargar las categorías</option>
    `;
  }
}

  let productoEditando = null;

  function cerrarModal() {
    modal.hidden = true;
    productoEditando = null;
    form.reset();
  }

  function abrirModal(producto = null) {
    productoEditando = producto;

    form.reset();

    modal.querySelector("#productModalTitle").textContent =
      producto ? "Editar producto" : "Nuevo producto";

    if (producto) {
      form.elements.referencia.value = producto.referencia || "";
      form.elements.nombre.value = producto.nombre || "";
      form.elements.descripcion.value = producto.descripcion || "";
      form.elements.categoria_id.value = producto.categoria_id ?? "";
      form.elements.precio_venta.value = producto.precio_venta ?? "";
      form.elements.stock_actual.value = producto.stock_actual ?? 0;
      form.elements.imagen.value = producto.imagen || "";
      form.elements.estado.value = producto.estado || "ACTIVO";
    } else {
      form.elements.stock_actual.value = 0;
      form.elements.estado.value = "ACTIVO";
    }

    modal.hidden = false;
    form.elements.referencia.focus();
  }

  modal.addEventListener("click", event => {
    if (event.target.closest("[data-product-close]")) {
      cerrarModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modal.hidden) {
      cerrarModal();
    }
  });

  // Interceptamos los botones antes de que app.js ejecute sus acciones locales.
  document.addEventListener("click", async event => {
    const crear = event.target.closest('[data-create="producto"]');
    const editar = event.target.closest("[data-product-edit]");
    const eliminar = event.target.closest("[data-product-delete]");
    const exportar = event.target.closest('[data-export="productos"]');

    if (!crear && !editar && !eliminar && !exportar) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (crear) {
      abrirModal();
      return;
    }

    if (editar) {
      const id = Number(editar.dataset.productEdit);
      const producto = productos.find(p => Number(p.producto_id) === id);

      if (producto) abrirModal(producto);
      return;
    }

    if (eliminar) {
      const id = Number(eliminar.dataset.productDelete);
      const producto = productos.find(p => Number(p.producto_id) === id);

      if (!producto) return;

      if (!confirm(`¿Quieres eliminar el producto "${producto.nombre}"?`)) {
        return;
      }

      try {
        await request(`${API}/${id}`, { method: "DELETE" });
        await cargarProductos();
        alert("Producto eliminado correctamente.");
      } catch (error) {
        alert(error.message);
      }

      return;
    }

    if (exportar) {
      if (!productos.length) {
        alert("No hay productos para exportar.");
        return;
      }

      const headers = [
        "producto_id",
        "referencia",
        "nombre",
        "descripcion",
        "categoria_id",
        "precio_venta",
        "stock_actual",
        "imagen",
        "estado"
      ];

      const csv = [
        headers.join(";"),
        ...productos.map(p =>
          headers.map(h =>
            `"${String(p[h] ?? "").replace(/"/g, '""')}"`
          ).join(";")
        )
      ].join("\r\n");

      const blob = new Blob(["\ufeff" + csv], {
        type: "text/csv;charset=utf-8"
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download = "netherwave-productos.csv";
      a.click();

      URL.revokeObjectURL(url);
    }
  }, true);

  // Alta y modificación en Oracle.
  form.addEventListener("submit", async event => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    data.precio_venta = Number(data.precio_venta);
    data.stock_actual = Number(data.stock_actual);

    data.categoria_id = data.categoria_id
      ? Number(data.categoria_id)
      : null;

    data.imagen = data.imagen.trim() || null;

    const boton = modal.querySelector("#productOracleSave");
    boton.disabled = true;

    try {
      if (productoEditando) {
        await request(`${API}/${productoEditando.producto_id}`, {
          method: "PUT",
          body: JSON.stringify(data)
        });
      } else {
        await request(API, {
          method: "POST",
          body: JSON.stringify(data)
        });
      }

      cerrarModal();
      await cargarProductos();

      alert(
        productoEditando
          ? "Producto actualizado correctamente."
          : "Producto creado correctamente."
      );
    } catch (error) {
      alert(error.message);
    } finally {
      boton.disabled = false;
    }
  });

  // Evitar que el buscador antiguo interfiera con los datos de Oracle.
  const buscador = document.querySelector(".nw-search");

  if (buscador) {
    buscador.addEventListener("input", () => {
      const texto = buscador.value.toLowerCase();

      tbody.querySelectorAll("tr").forEach(fila => {
        fila.hidden = !fila.textContent.toLowerCase().includes(texto);
      });
    });
  }

  cargarProductos();
  cargarCategorias();
});
