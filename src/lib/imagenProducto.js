import {
  EXTENSIONES_IMAGEN,
  ImagenInvalida as ImagenProductoInvalida,
  decodificarImagen,
  validarFormatoImagen,
} from "./formatoImagen.js";

export { ImagenProductoInvalida };

const LIMITE_BYTES = 5_000_000;
const LADO_MAXIMO = 1600;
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
  const datos = validarArchivoImagenProducto(archivo);
  const imagen = await decodificarImagen(archivo, datos.formato);

  try {
    const lado = Math.max(imagen.width, imagen.height);
    if (lado <= LADO_MAXIMO) return { contenido: archivo, ...datos };

    const lienzo = document.createElement("canvas");
    const escala = LADO_MAXIMO / lado;
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    const contexto = lienzo.getContext("2d");
    if (!contexto) throw new ImagenProductoInvalida("El navegador no pudo ajustar la imagen.");
    contexto.imageSmoothingQuality = "high";
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

    const contenido = await new Promise((resolver) => lienzo.toBlob(resolver, "image/webp", 0.88));
    if (!contenido || contenido.size > LIMITE_BYTES) {
      throw new ImagenProductoInvalida("No se pudo ajustar la imagen a 5 MB. Prueba con una foto de menor resolución.");
    }

    const extension = contenido.type === "image/webp" ? "webp" : "png";
    return { contenido, extension, formato: EXTENSIONES_IMAGEN[extension] };
  } finally {
    imagen.close();
  }
}
