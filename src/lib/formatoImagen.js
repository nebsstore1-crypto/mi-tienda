export const EXTENSIONES_IMAGEN = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export const FORMATOS_IMAGEN = Object.keys(EXTENSIONES_IMAGEN).map((extension) => `.${extension}`).join(",");
export const LIMITE_IMAGEN_BYTES = 2_000_000;
const FIRMA_PNG = [137, 80, 78, 71, 13, 10, 26, 10];

export class ImagenInvalida extends Error {}

export function validarFormatoImagen(archivo, extensiones = Object.keys(EXTENSIONES_IMAGEN)) {
  if (!archivo?.size) {
    throw new ImagenInvalida("Selecciona una imagen que no esté vacía.");
  }

  if (archivo.size > LIMITE_IMAGEN_BYTES) {
    throw new ImagenInvalida("La imagen supera el límite de 2 MB.");
  }

  const extension = archivo.name.split(".").at(-1)?.toLowerCase();
  const formato = extensiones.includes(extension) && EXTENSIONES_IMAGEN[extension];
  if (!archivo.name.includes(".") || !formato || (archivo.type && archivo.type !== formato)) {
    const formatos = [...new Set(extensiones.map((tipo) => tipo === "jpeg" ? "JPG" : tipo.toUpperCase()))];
    throw new ImagenInvalida(`Selecciona una imagen en uno de estos formatos: ${formatos.join(", ")}.`);
  }

  return { extension, formato };
}

async function tieneFirmaDeImagen(archivo, formato) {
  const bytes = new Uint8Array(await archivo.slice(0, 64).arrayBuffer());
  if (formato === "image/png") return FIRMA_PNG.every((valor, indice) => bytes[indice] === valor);
  if (formato === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;

  const cabecera = String.fromCharCode(...bytes);
  if (formato === "image/webp") return cabecera.startsWith("RIFF") && cabecera.slice(8, 12) === "WEBP";
  if (formato === "image/gif") return cabecera.startsWith("GIF87a") || cabecera.startsWith("GIF89a");
  if (formato !== "image/avif" || cabecera.slice(4, 8) !== "ftyp") return false;

  const marcas = /^(?:avif|avis)$/;
  if (marcas.test(cabecera.slice(8, 12))) return true;
  for (let indice = 16; indice + 4 <= cabecera.length; indice += 4) {
    if (marcas.test(cabecera.slice(indice, indice + 4))) return true;
  }
  return false;
}

export async function decodificarImagen(archivo, formato) {
  try {
    if (await tieneFirmaDeImagen(archivo, formato)) return await createImageBitmap(archivo);
  } catch {
    // Un archivo con firma válida todavía puede estar dañado.
  }
  throw new ImagenInvalida("El archivo está dañado o no corresponde al formato indicado.");
}

export async function comprobarImagen(archivo) {
  const datos = validarFormatoImagen(archivo);
  const imagen = await decodificarImagen(archivo, datos.formato);
  imagen.close();
  return datos;
}
