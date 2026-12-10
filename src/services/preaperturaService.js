import { supabase } from "../lib/supabase";

export async function obtenerPreapertura(signal) {
  const consulta = supabase.rpc("consultar_preapertura", {}, { get: false }).single();
  const { data, error } = await (signal ? consulta.abortSignal(signal) : consulta);
  if (error) throw error;
  return data;
}

export async function guardarPreapertura(activo, aperturaEn) {
  const { data, error } = await supabase
    .from("preapertura")
    .update({ activo, apertura_en: aperturaEn })
    .eq("id", 1)
    .select("activo, apertura_en")
    .single();

  if (error) throw error;
  return data;
}
