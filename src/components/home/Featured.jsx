import useProductos from "../../hooks/useProductos";
import TarjetaProducto from "../catalogo/TarjetaProducto";
import "../../styles/sliderProductos.css";

export default function Featured() {
  const { productos, loading } = useProductos();
  const destacados = productos.slice(0, 4);

  return (
    <section className="featured">
      <h2>🔥 Productos Destacados</h2>
      {loading ? (
        <p role="status">Cargando productos...</p>
      ) : destacados.length > 0 ? (
        <div className="contenedor-tarjetas">
          {destacados.map((producto) => <TarjetaProducto key={producto.id} producto={producto} />)}
        </div>
      ) : (
        <p>No hay productos disponibles.</p>
      )}
    </section>
  );
}
