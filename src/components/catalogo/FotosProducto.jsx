import { useRef, useState } from "react";
import "../../styles/fotosProducto.css";

export default function FotosProducto({ fotos, nombre }) {
  const [indice, setIndice] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialogo = useRef(null);
  const foto = fotos[indice];
  if (!foto) return null;

  function elegir(posicion) {
    setIndice((posicion + fotos.length) % fotos.length);
    setZoom(false);
  }

  function navegar(evento) {
    if (fotos.length < 2 || !["ArrowLeft", "ArrowRight"].includes(evento.key)) return;
    evento.preventDefault();
    elegir(indice + (evento.key === "ArrowLeft" ? -1 : 1));
  }

  const alt = nombre + " · Foto " + (indice + 1);
  return (
    <div className="fotos-producto" onKeyDown={navegar}>
      {fotos.length > 1 && (
        <div className="fotos-miniaturas" role="group" aria-label="Fotos del producto">
          {fotos.map((url, posicion) => (
            <button type="button" key={url} aria-label={"Ver foto " + (posicion + 1)}
              aria-pressed={indice === posicion} onClick={() => elegir(posicion)}>
              <img src={url} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
      <button type="button" className="producto-imagen foto-abrir" aria-label={"Ampliar " + alt}
        onClick={() => { setZoom(false); dialogo.current.showModal(); }}>
        <img src={foto} alt={alt} />
        <span aria-hidden="true">⛶</span>
      </button>
      <dialog ref={dialogo} className="fotos-modal" aria-label={"Fotos de " + nombre}>
        <div className="fotos-ampliacion">
          <img src={foto} alt={alt} loading="lazy" className={zoom ? "foto-zoom" : undefined} />
        </div>
        <div className="fotos-controles">
          {fotos.length > 1 && (
            <>
              <button type="button" onClick={() => elegir(indice - 1)} aria-label="Foto anterior">‹</button>
              <button type="button" onClick={() => elegir(indice + 1)} aria-label="Foto siguiente">›</button>
            </>
          )}
          <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? "Reducir" : "Ampliar"}</button>
          <button type="button" onClick={() => dialogo.current.close()}>Cerrar</button>
        </div>
      </dialog>
    </div>
  );
}
