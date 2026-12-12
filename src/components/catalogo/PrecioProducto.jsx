import { formatoPrecio } from "../../services/productosService";
import "../../styles/ofertas.css";

export default function PrecioProducto({ producto, className }) {
  const descuento = Number(producto.descuento_porcentaje);
  const original = Math.round(Number(producto.precio));
  const enOferta = producto.estado === "Oferta" && Number.isInteger(descuento)
    && descuento >= 1 && descuento <= 99 && original > 0;

  if (!enOferta) return <div className={className}>{formatoPrecio(producto.precio)}</div>;

  const ahorro = Math.round(original * descuento / 100);

  return (
    <div className="precio-oferta">
      <span>Antes <del>{formatoPrecio(original)}</del></span>
      <div className={className}>{formatoPrecio(original - ahorro)}</div>
      <strong>Ahorras {formatoPrecio(ahorro)} ({descuento} %)</strong>
    </div>
  );
}
