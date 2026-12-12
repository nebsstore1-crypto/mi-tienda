import { optimizarImagen } from "./optimizarImagen.js";
import {
  ImagenInvalida as ImagenProductoInvalida,
  validarFormatoImagen,
} from "./formatoImagen.js";

export { ImagenProductoInvalida };

const LIMITE_BYTES = 5_000_000;
const EXTENSIONES_PRODUCTO = ["jpg", "jpeg", "png", "webp"];
const NOMBRE_VALIDO = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]*\.[a-z0-9]+$/iu;

export const FORMATOS_IMAGEN_PRODUCTO = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

export function validarArchivoImagenProducto(archivo) {
  if (archivo.size > LIMITE_BYTES) {
    throw new ImagenProductoInvalida("La imagen supera el límite de 5 MB.");
  }
  const datos = validarFormatoImagen(archivo, EXTENSIONES_PRODUCTO);
  const nombre = archivo.name.normalize("NFC");
  if ([...nombre].length > 80 || !NOMBRE_VALIDO.test(nombre) || /\s\./u.test(nombre)) {
    throw new ImagenProductoInvalida(
      "El nombre del archivo debe tener hasta 80 caracteres, con letras, números, espacios, guiones o guion bajo antes de la extensión."
    );
  }

  return datos;
}

export async function prepararImagenProducto(archivo) {
  validarArchivoImagenProducto(archivo);
  const preparada = await optimizarImagen(archivo, "producto");
  if (preparada.contenido.size > LIMITE_BYTES) {
    throw new ImagenProductoInvalida("La imagen preparada supera 5 MB. Prueba con una foto de menor resolución.");
  }
  return preparada;
}
