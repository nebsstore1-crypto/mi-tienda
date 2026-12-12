import { supabase } from "../lib/supabase";
import { optimizarImagen } from "../lib/optimizarImagen";

export async function subirImagenCarousel(file) {

  const { contenido, extension, formato } = await optimizarImagen(file, "banner");
  const nombreArchivo = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("carousel")
    .upload(nombreArchivo, contenido, { contentType: formato });

  if (error) throw error;

  const { data } = supabase.storage
    .from("carousel")
    .getPublicUrl(nombreArchivo);

  return data.publicUrl;

}
