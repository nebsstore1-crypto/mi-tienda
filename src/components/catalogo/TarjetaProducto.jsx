import { Link } from "react-router-dom";
import PrecioProducto from "./PrecioProducto";

export default function TarjetaProducto({ producto }) {
  const tallas = producto.tallas ?? [];

  return (
    <div className={producto.estado === "Oferta" ? "tarjeta-producto tarjeta-oferta" : "tarjeta-producto"}>
      {producto.estado && (
        <span className={`etiqueta ${producto.estado === "Oferta" ? "oferta" : "nuevo"}`}>
          {producto.estado}
        </span>
      )}
      <Link
        to={`/producto/${producto.id}`}
        className="imagen-producto"
        aria-label={`Ver detalles de ${producto.nombre}`}
      >
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" decoding="async" />
      </Link>
      <div className="info-producto">
        <h3>{producto.nombre}</h3>
        <p className="categoria">{producto.categoria}</p>
        {tallas.length > 0 && <p className="tallas">Tallas: {tallas.join(", ")}</p>}
        <PrecioProducto producto={producto} className="precio" />
      </div>
    </div>
  );
}
