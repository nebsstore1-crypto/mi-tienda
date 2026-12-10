const LIMITE_BYTES = 5_000_000;
const LADO_MAXIMO = 1600;
const EXTENSIONES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
const FIRMA_PNG = [137, 80, 78, 71, 13, 10, 26, 10];
const NOMBRE_VALIDO = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]*\.[a-z0-9]+$/iu;

export const FORMATOS_IMAGEN_PRODUCTO = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

export class ImagenProductoInvalida extends Error {}

export function validarArchivoImagenProducto(archivo) {
  if (archivo.size > LIMITE_BYTES) {
    throw new ImagenProductoInvalida("La imagen supera el límite de 5 MB.");
  }
  if (archivo.size === 0) {
    throw new ImagenProductoInvalida("El archivo de imagen está vacío.");
  }

  const nombre = archivo.name.normalize("NFC");
  const extension = nombre.split(".").at(-1)?.toLowerCase();
  const formato = Object.hasOwn(EXTENSIONES, extension) && EXTENSIONES[extension];
  if (!formato || (archivo.type && archivo.type !== formato)) {
    throw new ImagenProductoInvalida("Selecciona una imagen JPG, PNG o WebP.");
  }
  if ([...nombre].length > 80 || !NOMBRE_VALIDO.test(nombre) || /\s\./u.test(nombre)) {
    throw new ImagenProductoInvalida(
      "El nombre del archivo debe tener hasta 80 caracteres, con letras, números, espacios, guiones o guion bajo antes de la extensión."
    );
  }

  return { extension, formato };
}

async function tieneFirmaDeImagen(archivo, formato) {
  const bytes = new Uint8Array(await archivo.slice(0, 12).arrayBuffer());
  if (formato === "image/png") return FIRMA_PNG.every((valor, indice) => bytes[indice] === valor);
  if (formato === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const cabecera = String.fromCharCode(...bytes);
  return cabecera.startsWith("RIFF") && cabecera.slice(8, 12) === "WEBP";
}

export async function prepararImagenProducto(archivo) {
  const datos = validarArchivoImagenProducto(archivo);
  let imagen;
  try {
    if (!(await tieneFirmaDeImagen(archivo, datos.formato))) throw new Error();
    imagen = await createImageBitmap(archivo);
  } catch {
    throw new ImagenProductoInvalida("El archivo está dañado o no corresponde al formato indicado.");
  }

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
    return { contenido, extension, formato: EXTENSIONES[extension] };
  } finally {
    imagen.close();
  }
}
