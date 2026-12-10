import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { obtenerGrupoCatalogo } from "../../services/productosService";
import TarjetaProducto from "./TarjetaProducto";
import "../../styles/sliderProductos.css";

const INTERVALO_ROTACION = 6000;

function GrupoProductos({ categoria }) {
  const [grupo, setGrupo] = useState(null);
  const [error, setError] = useState(false);
  const seccion = useRef(null);

  useEffect(() => {
    const controlador = new AbortController();
    let cursor = null;
    let temporizador;

    function programar() {
      temporizador = window.setTimeout(() => {
        const elemento = seccion.current;
        const posicion = elemento?.getBoundingClientRect();
        if (document.hidden || !posicion || posicion.bottom <= 0 || posicion.top >= window.innerHeight
          || elemento.contains(document.activeElement)) {
          programar();
          return;
        }
        cargar();
      }, INTERVALO_ROTACION);
    }

    async function cargar() {
      try {
        const resultado = await obtenerGrupoCatalogo(categoria, cursor, controlador.signal);
        if (controlador.signal.aborted) return;
        setGrupo(resultado.productos);
        setError(false);
        cursor = resultado.siguiente;
        if (resultado.rotar) programar();
      } catch (errorConsulta) {
        if (controlador.signal.aborted) return;
        console.error("Error cargando el grupo de productos:", errorConsulta);
        setError(true);
        programar();
      }
    }

    cargar();
    return () => {
      controlador.abort();
      window.clearTimeout(temporizador);
    };
  }, [categoria]);

  return (
    <section className="slider-productos" ref={seccion}>
      <h2>{categoria}</h2>

      {grupo?.length > 0 ? (
        <div className="contenedor-tarjetas">
          {grupo.map((producto) => (
            <TarjetaProducto key={producto.id} producto={producto} />
          ))}
        </div>
      ) : (
        <p role="status">
          {error ? "No se pudieron cargar los productos." : grupo ? "No hay productos disponibles." : "Cargando productos..."}
        </p>
      )}

      {grupo?.length > 0 && (
        <Link
          to={categoria === "Niño" ? "/nino" : `/${categoria.toLowerCase()}`}
          className="btn-categoria"
        >
          Ver categoría
        </Link>
      )}
    </section>
  );
}

export default function SliderProductos({ categoria }) {
  return <GrupoProductos key={categoria} categoria={categoria} />;
}
