import VistaImagen from "./VistaImagen";
import { FORMATOS_IMAGEN_PRODUCTO, validarArchivoImagenProducto } from "../../lib/imagenProducto";

export default function ColoresProducto({ colores, onChange, tieneImagen, guardando }) {
  function agregarColor() {
    onChange([...colores, {
      clave: crypto.randomUUID(),
      nombre: "",
      codigo: "#333333",
      imagen: "",
      usarPrincipal: false,
      disponible: true,
    }]);
  }

  function actualizar(clave, cambios) {
    onChange(colores.map((color) => color.clave === clave ? { ...color, ...cambios } : color));
  }

  return (
    <fieldset className="admin-colores" disabled={guardando}>
      <legend>Variantes de color</legend>
      {colores.map((color, indice) => (
        <fieldset className="admin-color" key={color.clave}>
          <legend>Color {indice + 1}</legend>
          <label>
            Nombre del color
            <input
              type="text"
              value={color.nombre}
              onChange={(evento) => actualizar(color.clave, { nombre: evento.target.value })}
              required
            />
          </label>
          <label>
            Color de la bolita
            <input
              type="color"
              value={color.codigo}
              onChange={(evento) => actualizar(color.clave, { codigo: evento.target.value })}
            />
          </label>
          <label className="admin-color-opcion">
            <input
              type="checkbox"
              checked={color.usarPrincipal}
              disabled={!tieneImagen}
              onChange={(evento) => actualizar(color.clave, { usarPrincipal: evento.target.checked })}
            />
            Usar la foto principal para este color
          </label>
          {!color.usarPrincipal && (
            <label>
              {color.imagen ? "Cambiar foto de este color" : "Foto de este color"}
              <input
                type="file"
                accept={FORMATOS_IMAGEN_PRODUCTO}
                aria-describedby="formatos-foto-producto"
                required={!color.imagen}
                onChange={(evento) => {
                  const archivo = evento.target.files[0];
                  if (!archivo) return;
                  try {
                    validarArchivoImagenProducto(archivo);
                    actualizar(color.clave, { imagen: archivo });
                  } catch (error) {
                    evento.currentTarget.value = "";
                    alert(error.message);
                  }
                }}
              />
            </label>
          )}
          {!color.usarPrincipal && typeof color.imagen === "string" && color.imagen && (
            <img src={color.imagen} width="85" alt={`Foto de ${color.nombre}`} />
          )}
          {!color.usarPrincipal && color.imagen instanceof File && <VistaImagen archivo={color.imagen} perfil="producto" width={85} disabled={guardando} />}
          <label className="admin-color-opcion">
            <input
              type="checkbox"
              checked={color.disponible}
              onChange={(evento) => actualizar(color.clave, { disponible: evento.target.checked })}
            />
            Disponible
          </label>
          <button type="button" onClick={() => onChange(colores.filter(({ clave }) => clave !== color.clave))}>
            Quitar color
          </button>
        </fieldset>
      ))}
      <button type="button" onClick={agregarColor}>Agregar color</button>
    </fieldset>
  );
}
