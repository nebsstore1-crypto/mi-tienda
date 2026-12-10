const ZONA_COLOMBIA = "America/Bogota";
export const APERTURA_OFICIAL = "2026-12-20T08:00:00-05:00";
const formateadorCampo = new Intl.DateTimeFormat("sv-SE", {
  timeZone: ZONA_COLOMBIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const formateadorFecha = new Intl.DateTimeFormat("es-CO", {
  timeZone: ZONA_COLOMBIA,
  dateStyle: "long",
  timeStyle: "short",
});

export function paraCampoColombia(fecha) {
  const partes = Object.fromEntries(
    formateadorCampo.formatToParts(new Date(fecha)).map(({ type, value }) => [type, value])
  );
  const { year, month, day, hour, minute } = partes;
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function desdeCampoColombia(valor) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) return null;
  const fecha = new Date(`${valor}:00-05:00`);
  if (!Number.isFinite(fecha.getTime()) || paraCampoColombia(fecha) !== valor) return null;
  return fecha.toISOString();
}

export function mostrarFechaColombia(fecha) {
  return formateadorFecha.format(new Date(fecha));
}

export function tiempoRestante(aperturaEn, ahora) {
  const total = Math.max(0, Math.ceil((Date.parse(aperturaEn) - ahora) / 1000));

  return [
    Math.floor(total / 86_400),
    Math.floor(total / 3600) % 24,
    Math.floor(total / 60) % 60,
    total % 60,
  ];
}
