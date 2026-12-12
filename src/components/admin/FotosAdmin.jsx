import { useState } from "react";
import { FORMATOS_IMAGEN_PRODUCTO, validarArchivoImagenProducto } from "../../lib/imagenProducto";
import VistaImagen from "./VistaImagen";

export default function FotosAdmin({ fotos, onChange, onPrincipal, disabled }) {
  const [error, setError] = useState("");

  function agregar(evento) {
    try {
      const archivos = Array.from(evento.currentTarget.files);
      if (fotos.length + archivos.length > 16) throw new Error("Puedes agregar hasta 16 fotos secundarias.");
      const nuevas = archivos.map((imagen) => {
        validarArchivoImagenProducto(imagen);
        return { id: crypto.randomUUID(), imagen };
      });
      if (nuevas.length) onChange([...fotos, ...nuevas]);
      setError("");
    } catch (problema) {
      setError(problema.message);
    } finally {
      evento.currentTarget.value = "";
    }
  }

  function mover(indice, destino) {
    const orden = [...fotos];
    [orden[indice], orden[destino]] = [orden[destino], orden[indice]];
    onChange(orden);
  }

  return (
    <fieldset className="admin-colores" disabled={disabled}>
      <legend>Fotos del producto</legend>
      <label>Agregar fotos
        <input type="file" accept={FORMATOS_IMAGEN_PRODUCTO} multiple onChange={agregar} />
      </label>
      {error && <p role="alert">{error}</p>}
      {fotos.map((foto, indice) => (
        <fieldset key={foto.id} className="admin-color">
          <legend>Foto secundaria {indice + 1}</legend>
          {foto.imagen instanceof File
            ? <VistaImagen archivo={foto.imagen} perfil="producto" width={120} disabled={disabled} />
            : <img src={foto.imagen} alt={"Foto " + (indice + 1)} width="120" loading="lazy" />}
          <button type="button" onClick={() => onPrincipal(foto)}>Hacer principal</button>
          <button type="button" disabled={!indice} onClick={() => mover(indice, indice - 1)}>Subir</button>
          <button type="button" disabled={indice === fotos.length - 1} onClick={() => mover(indice, indice + 1)}>Bajar</button>
          <button type="button" onClick={() => onChange(fotos.filter(({ id }) => id !== foto.id))}>Quitar</button>
        </fieldset>
      ))}
    </fieldset>
  );
}
