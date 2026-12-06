import useProductos from "../../hooks/useProductos";

import {
  eliminarProducto,
  formatoPrecio
} from "../../services/productosService";

import {
  eliminarImagen
} from "../../services/storageService";


function TablaProductos({ onEditar }) {

  const {
    productos,
    loading,
    recargar
  } = useProductos();


  // ==========================
  // EDITAR PRODUCTO
  // ==========================

  function editarProductoSeleccionado(producto) {

    onEditar(producto);

  }


  // ==========================
  // ELIMINAR PRODUCTO
  // ==========================

  async function eliminarProductoSeleccionado(producto) {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar "${producto.nombre}" y sus imágenes?`
    );
    if (!confirmar) return;

    try {
      const urls = await eliminarProducto(producto.id);
      const resultados = await Promise.allSettled(urls.map(eliminarImagen));

      if (resultados.some(({ status }) => status === "rejected")) {
        alert("Producto eliminado. Quedaron archivos pendientes de limpiar.");
      } else {
        alert("Producto eliminado.");
      }
    } catch (error) {
      console.error("Error eliminando producto:", error);
      alert("No se pudo confirmar la eliminación. Revisa la tabla antes de reintentar.");
    } finally {
      recargar();
    }
  }


  // ==========================
  // CARGANDO
  // ==========================

  if (loading) {

    return (
      <h2>
        Cargando productos...
      </h2>
    );

  }


  // ==========================
  // TABLA
  // ==========================

  return (

    <div className="tabla-productos">

      <h2>
        Productos registrados
      </h2>


      <table>

        <thead>

          <tr>

            <th>Imagen</th>

            <th>Nombre</th>

            <th>Categoría</th>

            <th>Precio</th>

            <th>Stock</th>

            <th>Estado</th>

            <th>Editar</th>

            <th>Eliminar</th>

          </tr>

        </thead>


        <tbody>

          {productos.map((producto) => (

            <tr key={producto.id}>


              {/* ==========================
                  IMAGEN
              ========================== */}

              <td>

                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  width="70"
                />

              </td>


              {/* ==========================
                  NOMBRE
              ========================== */}

              <td>

                {producto.nombre}

              </td>


              {/* ==========================
                  CATEGORÍA
              ========================== */}

              <td>

                {producto.categoria}

              </td>


              {/* ==========================
                  PRECIO
              ========================== */}

              <td>

                {formatoPrecio(
                  producto.precio
                )}

              </td>


              {/* ==========================
                  STOCK
              ========================== */}

              <td>

                {producto.stock}

              </td>


              {/* ==========================
                  ESTADO
              ========================== */}

              <td>

                {producto.estado}

              </td>


              {/* ==========================
                  EDITAR
              ========================== */}

              <td>

                <button
                  className="btn-editar"
                  onClick={() =>
                    editarProductoSeleccionado(
                      producto
                    )
                  }
                >

                  ✏️

                </button>

              </td>


              {/* ==========================
                  ELIMINAR
              ========================== */}

              <td>

                <button
                  className="btn-eliminar"
                  onClick={() =>
                    eliminarProductoSeleccionado(
                      producto
                    )
                  }
                >

                  🗑️

                </button>

              </td>


            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}


export default TablaProductos;