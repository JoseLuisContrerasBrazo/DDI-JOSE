
document.addEventListener("DOMContentLoaded", () => {
  const botonCategorias = document.getElementById("gestionarCategorias");

  if (!botonCategorias) {
    console.error("No se encuentra el botón gestionarCategorias");
    return;
  }

  botonCategorias.addEventListener("click", gestionarCategorias);


async function obtenerCategorias() {
  const respuesta = await fetch("/api/categorias");

  if (!respuesta.ok) {
    throw new Error("No se pudieron obtener las categorías");
  }

  const datos = await respuesta.json();

  console.log("Categorías recibidas:", datos.categorias);

  return datos.categorias;
}


  async function gestionarCategorias() {
    try {
      const categorias = await obtenerCategorias();

      let listado = "CATEGORÍAS REGISTRADAS\n\n";

      if (categorias.length === 0) {
        listado += "No hay categorías registradas.\n";
      } else {
        categorias.forEach((categoria) => {
          listado += `${categoria.categoria_id} - ${categoria.nombre}\n`;
        });
      }

      listado += "\n¿Qué quieres hacer?\n";
      listado += "1. Crear categoría\n";
      listado += "2. Editar categoría\n";
      listado += "3. Eliminar categoría\n";
      listado += "4. Cancelar";

      const opcion = prompt(listado);

      if (opcion === "1") {
        await crearCategoria();
      } else if (opcion === "2") {
        await editarCategoria(categorias);
      } else if (opcion === "3") {
        await eliminarCategoria(categorias);
      }
    } catch (error) {
      console.error(error);
      alert("Error al gestionar las categorías.");
    }
  }

  async function crearCategoria() {
    const nombre = prompt("Nombre de la nueva categoría:");

    if (!nombre || !nombre.trim()) {
      return;
    }

    const descripcion = prompt("Descripción de la categoría:") || "";

    const respuesta = await fetch("/api/categorias", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nombre: nombre.trim(),
        descripcion: descripcion.trim()
      })
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      alert(resultado.error || "No se pudo crear la categoría.");
      return;
    }

    alert("Categoría creada correctamente.");
    location.reload();
  }

  async function editarCategoria(categorias) {
    const id = prompt("Introduce el ID de la categoría que quieres editar:");

    if (!id) {
      return;
    }

    const categoria = categorias.find(
      (item) => String(item.categoria_id) === id.trim()
    );

    if (!categoria) {
      alert("No existe una categoría con ese ID.");
      return;
    }

    const nombre = prompt("Nuevo nombre:", categoria.nombre);

    if (!nombre || !nombre.trim()) {
      return;
    }

    const descripcion = prompt(
      "Nueva descripción:",
      categoria.descripcion || ""
    );

    const respuesta = await fetch(`/api/categorias/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nombre: nombre.trim(),
        descripcion: (descripcion || "").trim()
      })
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      alert(resultado.error || "No se pudo actualizar la categoría.");
      return;
    }

    alert("Categoría actualizada correctamente.");
    location.reload();
  }

  async function eliminarCategoria(categorias) {
    const id = prompt("Introduce el ID de la categoría que quieres eliminar:");

    if (!id) {
      return;
    }

    const categoria = categorias.find(
      (item) => String(item.categoria_id) === id.trim()
    );

    if (!categoria) {
      alert("No existe una categoría con ese ID.");
      return;
    }

    const confirmar = confirm(
      `¿Seguro que quieres eliminar la categoría "${categoria.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    const respuesta = await fetch(`/api/categorias/${id}`, {
      method: "DELETE"
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      alert(
        resultado.error ||
        "No se pudo eliminar la categoría. Puede tener productos asociados."
      );
      return;
    }

    alert("Categoría eliminada correctamente.");
    location.reload();
  }
});
