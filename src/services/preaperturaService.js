import { supabase } from "../lib/supabase";
import { APERTURA_OFICIAL } from "../lib/preapertura";

export const CLAVE_PREAPERTURA_LOCAL = "nesb.preapertura.local";

export function usaPreaperturaLocal() {
  if (typeof window === "undefined") return false;
  return import.meta.env.DEV || ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
}

function leerPreaperturaLocal() {
  const inicial = { activo: true, apertura_en: APERTURA_OFICIAL };
  try {
    const guardado = JSON.parse(window.localStorage.getItem(CLAVE_PREAPERTURA_LOCAL));
    if (typeof guardado?.activo === "boolean" && Number.isFinite(Date.parse(guardado.apertura_en))) {
      return guardado;
    }
  } catch {
    // Una preferencia local inválida se descarta y se usa la fecha oficial.
  }
  return inicial;
}

export async function obtenerPreapertura(signal) {
  if (usaPreaperturaLocal()) {
    return { ...leerPreaperturaLocal(), hora_servidor: new Date().toISOString() };
  }

  const consulta = supabase.rpc("consultar_preapertura", {}, { get: false }).single();
  const { data, error } = await (signal ? consulta.abortSignal(signal) : consulta);
  if (error) throw error;
  return data;
}

export async function guardarPreapertura(activo, aperturaEn) {
  if (usaPreaperturaLocal()) {
    const data = { activo, apertura_en: aperturaEn };
    window.localStorage.setItem(CLAVE_PREAPERTURA_LOCAL, JSON.stringify(data));
    return data;
  }

  const { data, error } = await supabase
    .from("preapertura")
    .update({ activo, apertura_en: aperturaEn })
    .eq("id", 1)
    .select("activo, apertura_en")
    .single();

  if (error) throw error;
  return data;
}
