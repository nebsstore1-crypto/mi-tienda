import { useEffect, useState } from "react";
import { conservarOriginal, debeConservarOriginal, optimizarImagen } from "../../lib/optimizarImagen";

const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const peso = (bytes) => `${numero.format(bytes / 1024)} KB`;

export default function VistaImagen({ archivo, perfil, className, width, disabled }) {
  const [opcion, setOpcion] = useState(null);
  const conservar = opcion?.archivo === archivo ? opcion.conservar : debeConservarOriginal(archivo);
  const [resultado, setResultado] = useState(null);
  const actual = resultado?.archivo === archivo && resultado.conservar === conservar ? resultado : null;

  useEffect(() => {
    let vigente = true;
    let url;
    optimizarImagen(archivo, perfil).then(({ contenido, formato }) => {
      if (!vigente) return;
      url = URL.createObjectURL(contenido);
      setResultado({ archivo, conservar, url, formato, bytes: contenido.size });
    }).catch((error) => {
      if (vigente) setResultado({ archivo, conservar, error: error.message });
    });
    return () => {
      vigente = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [archivo, perfil, conservar]);

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={conservar}
          disabled={disabled}
          onChange={(evento) => {
            const conservar = evento.target.checked;
            conservarOriginal(archivo, conservar);
            setOpcion({ archivo, conservar });
          }}
        />
        {" "}Conservar original (logos o imágenes sin pérdida)
      </label>
      {actual?.url && <img src={actual.url} alt="Vista previa de la imagen preparada" className={className} width={width} />}
      <p role={actual?.error ? "alert" : "status"}>
        {actual?.error || (actual?.url
          ? `Original: ${peso(archivo.size)} · Preparada (${actual.formato.slice(6).toUpperCase()}): ${peso(actual.bytes)} · Ahorro: ${numero.format((1 - actual.bytes / archivo.size) * 100)} %`
          : `Original: ${peso(archivo.size)} · Preparando imagen…`)}
      </p>
    </div>
  );
}
