import { decodificarImagen, ImagenInvalida, LIMITE_IMAGEN_BYTES, validarFormatoImagen } from "./formatoImagen.js";

const perfiles = {
  producto: { ancho: 1200, alto: 1200, calidad: 0.85 },
  fondo: { ancho: 1920, alto: 1080, calidad: 0.85 },
  banner: { ancho: 1920, alto: 1080, calidad: 0.85 },
  categoria: { ancho: 1200, alto: 1200, calidad: 0.8 },
  miniatura: { ancho: 600, alto: 600, calidad: 0.8 },
};

const originales = new WeakSet();
const resultados = new WeakMap();
const pendientes = [];
let activas = 0;
const CONVERSIONES_SIMULTANEAS = 2;

export function debeConservarOriginal(archivo) {
  return originales.has(archivo);
}

export function conservarOriginal(archivo, conservar) {
  if (conservar) originales.add(archivo);
  else originales.delete(archivo);
}

function procesarCola() {
  while (activas < CONVERSIONES_SIMULTANEAS && pendientes.length) {
    activas++;
    const { convertir, resolver, rechazar } = pendientes.shift();
    convertir().then(resolver, rechazar).finally(() => {
      activas--;
      procesarCola();
    });
  }
}

async function convertirImagen(archivo, { ancho, alto, calidad }, conservar) {
  const datos = validarFormatoImagen(archivo);
  const imagen = await decodificarImagen(archivo, datos.formato);
  let lienzo;
  try {
    const escala = Math.min(1, ancho / imagen.width, alto / imagen.height);
    const preservarFormato = ["image/gif", "image/avif"].includes(datos.formato);
    const esWebP = datos.formato === "image/webp";
    // VP8X guarda el indicador de animación en el primer byte de su contenido.
    const cabecera = esWebP ? new Uint8Array(await archivo.slice(12, 21).arrayBuffer()) : [];
    const animada = esWebP && String.fromCharCode(...cabecera.slice(0, 4)) === "VP8X"
      && Boolean(cabecera[8] & 2);
    if (conservar || preservarFormato || animada || (esWebP && escala === 1)) {
      return { ...datos, contenido: archivo };
    }

    lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    const contexto = lienzo.getContext("2d", { alpha: true });
    if (!contexto) throw new Error("Canvas no está disponible.");
    contexto.imageSmoothingQuality = "high";
    contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

    const contenido = await new Promise((resolver) => lienzo.toBlob(resolver, "image/webp", calidad));
    if (!contenido?.size || contenido.type !== "image/webp") {
      throw new Error("El navegador no pudo generar WebP.");
    }
    if (contenido.size > LIMITE_IMAGEN_BYTES) {
      throw new ImagenInvalida("La imagen preparada supera 2 MB. Prueba con una foto de menor resolución.");
    }
    return { contenido, extension: "webp", formato: "image/webp" };
  } catch (error) {
    if (error instanceof ImagenInvalida) throw error;
    throw new ImagenInvalida("No se pudo convertir la imagen a WebP. Prueba con otro archivo o navegador.", { cause: error });
  } finally {
    imagen.close();
    if (lienzo) lienzo.width = lienzo.height = 0;
  }
}

export function optimizarImagen(archivo, perfil) {
  const conservar = originales.has(archivo);
  const clave = `${perfil}:${conservar}`;
  let porPerfil = resultados.get(archivo);
  if (!porPerfil) {
    porPerfil = new Map();
    resultados.set(archivo, porPerfil);
  }
  if (!porPerfil.has(clave)) {
    const conversion = new Promise((resolver, rechazar) => {
      pendientes.push({
        convertir: () => convertirImagen(archivo, perfiles[perfil], conservar),
        resolver,
        rechazar,
      });
      procesarCola();
    }).catch((error) => {
      porPerfil.delete(clave);
      throw error;
    });
    porPerfil.set(clave, conversion);
  }
  return porPerfil.get(clave);
}
