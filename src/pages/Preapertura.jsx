import logo from "../assets/images/logo.png";
import tenis from "../assets/images/icono-hombre.png";
import { mostrarFechaColombia, tiempoRestante } from "../lib/preapertura";
import "../styles/preapertura.css";

const unidades = ["Días", "Horas", "Minutos", "Segundos"];
const colores = ["#ff555d", "#4b9dff", "#4de3a0", "#d6efff"];
const luces = Array.from({ length: 20 }, (_, indice) => ({
  color: colores[indice % colores.length],
  retraso: `${-(indice % 7) * 0.51}s`,
}));
const copos = Array.from({ length: 28 }, (_, indice) => ({
  izquierda: `${(indice * 37 + 3) % 100}%`,
  tamano: `${2 + (indice % 4)}px`,
  duracion: `${13 + (indice * 7) % 15}s`,
  retraso: `${-((indice * 11) % 28)}s`,
}));

export default function Preapertura({ aperturaEn, ahora }) {
  const restante = tiempoRestante(aperturaEn, ahora);

  return (
    <main className="preapertura" aria-labelledby="titulo-preapertura">
      <div className="preapertura-escena" aria-hidden="true">
        <img className="preapertura-tenis preapertura-tenis-izquierdo" src={tenis} alt="" />
        <img className="preapertura-tenis preapertura-tenis-derecho" src={tenis} alt="" />
      </div>
      <div className="preapertura-luces" aria-hidden="true">
        {luces.map(({ color, retraso }, indice) => (
          <span key={indice} style={{ "--color": color, "--retraso": retraso }} />
        ))}
      </div>
      <div className="preapertura-nieve" aria-hidden="true">
        {copos.map(({ izquierda, tamano, duracion, retraso }, indice) => (
          <span key={indice} style={{
            left: izquierda,
            "--tamano": tamano,
            "--duracion": duracion,
            "--retraso": retraso,
          }} />
        ))}
      </div>

      <section className="preapertura-contenido">
        <div className="preapertura-marca">
          <img className="preapertura-logo" src={logo} alt="NESB Store" />
          <span className="preapertura-gorro" aria-hidden="true"><span /></span>
        </div>
        <h1 id="titulo-preapertura"><span>Próxima apertura</span></h1>

        <div className="preapertura-contador" role="timer" aria-label="Tiempo para la apertura">
          {restante.map((valor, indice) => (
            <div className="preapertura-unidad" key={unidades[indice]}>
              <strong>{String(valor).padStart(2, "0")}</strong>
              <span>{unidades[indice]}</span>
            </div>
          ))}
        </div>
        <p className="preapertura-fecha">
          <time dateTime={aperturaEn}>{mostrarFechaColombia(aperturaEn)}</time>
          {" ·"}
        </p>
        <p className="preapertura-frase">«Como el ave fénix, renacemos de nuestras experiencias, transformamos los desafíos en fortaleza y emprendemos el vuelo hacia nuestros sueños»</p>
      </section>
    </main>
  );
}
