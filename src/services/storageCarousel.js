import { supabase } from "../lib/supabase";
import { comprobarImagen } from "../lib/formatoImagen";

export async function subirImagenCarousel(file) {

  const { extension, formato } = await comprobarImagen(file);
  const nombreArchivo = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("carousel")
    .upload(nombreArchivo, file, { contentType: formato });

  if (error) throw error;

  const { data } = supabase.storage
    .from("carousel")
    .getPublicUrl(nombreArchivo);

  return data.publicUrl;

}
