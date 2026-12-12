import FotosProducto from "../components/catalogo/FotosProducto";
import { obtenerImagenesProducto } from "../services/productosService";
import PrecioProducto from "../components/catalogo/PrecioProducto";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../styles/producto.css";

function DetalleProducto({ producto, secundarias }) {
  const colores = producto.colores ?? [];
  const tallas = producto.tallas ?? [];
  const [colorElegido, setColorElegido] = useState(null);
  const [tallaElegida, setTallaElegida] = useState("");
  const hayStock = Number(producto.stock) > 0;
  const color = hayStock
    ? colores[colorElegido] ?? colores.find((variante) => variante.disponible)
    : undefined;
  const portada = colorElegido === null ? producto.imagen : color?.imagen ?? producto.imagen;
  const fotos = [...new Set([portada, producto.imagen, ...secundarias].filter(Boolean))];
  const disponible = hayStock && (colores.length === 0 || Boolean(color));
  const detallesPedido = [
    color && `Color: ${color.nombre}`,
    tallaElegida && `Talla: ${tallaElegida}`,
  ].filter(Boolean);
  const mensaje = [`Hola, estoy interesado en el producto: ${producto.nombre}`, ...detallesPedido].join("\n");
  const whatsapp = `https://wa.me/573228593252?text=${encodeURIComponent(mensaje)}`;

  return (
    <section className="producto-detalle">
      <div className="producto-contenedor">
        <div className="producto-galeria">
          <FotosProducto key={portada} fotos={fotos} nombre={producto.nombre} />
          {colores.length > 0 && (
            <div className="producto-opciones">
              <h3 id="producto-colores">Color{color ? `: ${color.nombre}` : ""}</h3>
              <div className="producto-opciones-lista" role="group" aria-labelledby="producto-colores">
                {colores.map((variante, indice) => {
                  const habilitado = hayStock && variante.disponible;
                  const etiqueta = habilitado ? variante.nombre : `${variante.nombre} (agotado)`;
                  return (
                    <button
                      type="button"
                      className="producto-color"
                      key={indice}
                      style={{ "--color-variante": variante.codigo }}
                      title={etiqueta}
                      aria-label={etiqueta}
                      aria-pressed={color === variante}
                      disabled={!habilitado}
                      onClick={() => setColorElegido(indice)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="producto-info">
          <span className="producto-categoria">{producto.categoria}</span>
          <h1>{producto.nombre}</h1>
          <PrecioProducto producto={producto} className="producto-precio" />
          <div className="producto-stock">
            {disponible
              ? <span className="stock-disponible">🟢 Disponible</span>
              : <span className="stock-agotado">🔴 Agotado</span>}
          </div>

          {tallas.length > 0 && (
            <div className="producto-opciones">
              <h3 id="producto-tallas">Tallas</h3>
              <div className="producto-opciones-lista" role="group" aria-labelledby="producto-tallas">
                {tallas.map((talla) => (
                  <button
                    type="button"
                    className="producto-talla"
                    key={talla}
                    aria-pressed={tallaElegida === talla}
                    onClick={() => setTallaElegida(talla)}
                  >
                    {talla}
                  </button>
                ))}
              </div>
            </div>
          )}

          {producto.estado && <p className="producto-estado">Estado: {producto.estado}</p>}
          {producto.descripcion && (
            <div className="producto-descripcion">
              <h3>Descripción</h3>
              <p>{producto.descripcion}</p>
            </div>
          )}

          {disponible && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-comprar">
              📲 Comprar por WhatsApp
            </a>
          )}

          <Link to="/catalogo" className="btn-volver">← Volver al catálogo</Link>
        </div>
      </div>
    </section>
  );
}

export default function Producto() {
  const { id } = useParams();
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let vigente = true;

    async function cargar() {
      try {
        const { data, error } = await supabase.from("productos").select("*").eq("id", id).single();
        if (error) throw error;
        const galeria = await obtenerImagenesProducto(id).catch(() => []);
        if (vigente) setResultado({ id, producto: data, fotos: galeria.map(({ imagen }) => imagen) });
      } catch (error) {
        if (vigente) {
          console.error("Error cargando producto:", error);
          setResultado({ id, producto: null });
        }
      }
    }

    cargar();
    return () => { vigente = false; };
  }, [id]);

  if (resultado?.id !== id) {
    return <section className="producto-loading"><h2>Cargando producto...</h2></section>;
  }

  if (!resultado.producto) {
    return (
      <section className="producto-error">
        <h2>😕 Producto no encontrado</h2>
        <p>El producto que buscas no existe o fue eliminado.</p>
        <Link to="/catalogo" className="btn-volver">← Volver al catálogo</Link>
      </section>
    );
  }

  return <DetalleProducto key={id} producto={resultado.producto} secundarias={resultado.fotos} />;
}
