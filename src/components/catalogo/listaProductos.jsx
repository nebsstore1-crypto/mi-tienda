import { useCallback, useEffect, useRef, useState } from "react";
import { obtenerLoteProductos } from "../../services/productosService";
import TarjetaProducto from "./TarjetaProducto";
import "../../styles/sliderProductos.css";

const formatoCantidad = new Intl.NumberFormat("es-CO");

function CategoriaProductos({ categoria }) {
  const [solicitud, setSolicitud] = useState({ cursor: null });
  const [resultado, setResultado] = useState({
    productos: [],
    total: null,
    quedanProductos: true,
    cargando: true,
    error: false,
  });
  const finalLista = useRef(null);
  const { productos, total, quedanProductos, cargando, error } = resultado;

  useEffect(() => {
    const controlador = new AbortController();

    async function cargar() {
      try {
        const lote = await obtenerLoteProductos(categoria, solicitud.cursor, controlador.signal);
        if (controlador.signal.aborted) return;

        setResultado((actual) => ({
          productos: [...actual.productos, ...lote.productos],
          total: lote.total ?? actual.total,
          quedanProductos: lote.quedanProductos,
          cargando: false,
          error: false,
        }));
      } catch (errorConsulta) {
        if (controlador.signal.aborted) return;
        console.error("Error cargando productos:", errorConsulta);
        setResultado((actual) => ({ ...actual, cargando: false, error: true }));
      }
    }

    cargar();
    return () => controlador.abort();
  }, [categoria, solicitud]);

  const cursor = productos.at(-1)?.id ?? null;

  const cargarMas = useCallback(() => {
    if (cargando || !quedanProductos) return;
    setResultado((actual) => ({ ...actual, cargando: true, error: false }));
    setSolicitud({ cursor });
  }, [cargando, cursor, quedanProductos]);

  useEffect(() => {
    if (cargando || error || !quedanProductos || !finalLista.current || !("IntersectionObserver" in window)) {
      return;
    }

    let vigente = true;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!vigente || !entrada?.isIntersecting) return;
      observador.disconnect();
      cargarMas();
    }, { rootMargin: "0px 0px 420px" });

    observador.observe(finalLista.current);
    return () => {
      vigente = false;
      observador.disconnect();
    };
  }, [cargando, cargarMas, error, quedanProductos]);

  return (
    <section className="lista-productos">
      <h2>{categoria}</h2>
      {total > 0 && (
        <p className="lista-productos-total">
          {formatoCantidad.format(total)} {total === 1 ? "producto" : "productos"}
        </p>
      )}

      {productos.length > 0 && (
        <div className="contenedor-tarjetas">
          {productos.map((producto) => <TarjetaProducto key={producto.id} producto={producto} />)}
        </div>
      )}

      <div className="lista-productos-estado" ref={finalLista}>
        {cargando && <p role="status">Cargando productos…</p>}
        {error && <p role="status">No se pudieron cargar los productos.</p>}
        {!cargando && !quedanProductos && (
          <p>{productos.length ? "Ya viste todos los productos de esta categoría." : "No hay productos disponibles."}</p>
        )}
        {!cargando && quedanProductos && (
          <button className="btn-categoria lista-productos-cargar" type="button" onClick={cargarMas}>
            {error ? "Reintentar" : "Ver más productos"}
          </button>
        )}
      </div>
    </section>
  );
}

export default function ListaProductos({ categoria }) {
  return <CategoriaProductos key={categoria} categoria={categoria} />;
}
