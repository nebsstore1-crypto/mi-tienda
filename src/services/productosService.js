import { supabase } from "../lib/supabase";

const PRODUCTOS_POR_LOTE = 24;
const PRODUCTOS_POR_GRUPO = 6;

export async function obtenerLoteProductos(
  categoria, cursor, signal,
  { cantidad = PRODUCTOS_POR_LOTE, contar = cursor === null } = {},
) {
  const columnas = "id,nombre,categoria,precio,imagen,estado,tallas";
  function consultar(columnasSeleccionadas) {
    let consulta = supabase
      .from("productos")
      .select(columnasSeleccionadas, contar ? { count: "exact" } : undefined)
      .eq("categoria", categoria)
      .order("id", { ascending: true })
      .limit(cantidad + 1)
      .abortSignal(signal);

    if (cursor !== null) consulta = consulta.gt("id", cursor);
    return consulta;
  }

  let { data, count, error } = await consultar(columnas + ",descuento_porcentaje");
  if (error?.code === "42703") ({ data, count, error } = await consultar(columnas));
  if (error) throw error;
  return {
    productos: data.slice(0, cantidad),
    quedanProductos: data.length > cantidad,
    total: count,
  };
}

export async function obtenerGrupoCatalogo(categoria, cursor, signal) {
  const opciones = { cantidad: PRODUCTOS_POR_GRUPO, contar: false };
  const lote = await obtenerLoteProductos(categoria, cursor, signal, opciones);
  if (cursor === null || lote.productos.length === PRODUCTOS_POR_GRUPO) {
    return {
      productos: lote.productos,
      siguiente: lote.quedanProductos ? lote.productos.at(-1).id : null,
      rotar: lote.quedanProductos || cursor !== null,
    };
  }

  // Completar el último grupo con el inicio para mantener seis tarjetas mientras haya suficientes productos.
  const inicio = await obtenerLoteProductos(categoria, null, signal, opciones);
  if (!inicio.quedanProductos || lote.productos.length === 0) {
    return {
      productos: inicio.productos,
      siguiente: inicio.quedanProductos ? inicio.productos.at(-1).id : null,
      rotar: inicio.quedanProductos,
    };
  }

  const productos = [...lote.productos, ...inicio.productos.slice(0, PRODUCTOS_POR_GRUPO - lote.productos.length)];
  return { productos, siguiente: productos.at(-1).id, rotar: true };
}

// ==========================================
// OBTENER PRODUCTOS
// ==========================================

export async function obtenerProductos() {

  const { data, error } = await supabase
    .from("productos")
    .select("*")
    .order("id", { ascending: true });

  if (error) throw error;

  return data;
}


// ==========================================
// GUARDAR Y ELIMINAR PRODUCTOS
// ==========================================

export async function guardarProductoConOpciones(producto, fotos) {
  if (producto.descuento_porcentaje != null) {
    const { error } = await supabase.from("productos").select("descuento_porcentaje").limit(0);
    if (error) throw error;
  }

  const { error } = fotos === undefined
    ? await supabase.rpc("nesb_save_product_options", { product_data: producto })
    : await supabase.rpc("nesb_save_manual_gallery", { product_data: producto, gallery_urls: fotos });

  if (error) throw error;
}

export async function eliminarProducto(id) {
  const { data, error } = await supabase.rpc("nesb_delete_product", {
    product_key: { id }
  });

  if (error) throw error;
  return data;
}

// ==========================================
// AGREGAR IMAGEN ADICIONAL
// ==========================================

export async function agregarImagenProducto(
  productoId,
  imagen,
  orden = 1
) {

  const { data, error } = await supabase
    .from("producto_imagenes")
    .insert([
      {
        producto_id: productoId,
        imagen: imagen,
        orden: orden
      }
    ])
    .select();

  if (error) throw error;

  return data;

}


// ==========================================
// OBTENER IMÁGENES DE UN PRODUCTO
// ==========================================

export async function obtenerImagenesProducto(
  productoId
) {

  const { data, error } = await supabase
    .from("producto_imagenes")
    .select("*")
    .eq("producto_id", productoId)
    .order("orden", {
      ascending: true
    });

  if (error) throw error;

  return data;

}


// ==========================================
// ELIMINAR IMAGEN ADICIONAL
// ==========================================

export async function eliminarImagenProducto(id) {

  const { error } = await supabase
    .from("producto_imagenes")
    .delete()
    .eq("id", id);

  if (error) throw error;

}


// ==========================================
// FORMATO DE PRECIO
// ==========================================

export function formatoPrecio(valor) {

  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return "$0";
  }

  const numero = typeof valor === "number"
    ? valor
    : Number(String(valor).replace(/\./g, "").replace(/,/g, ""));

  if (isNaN(numero)) {
    return "$0";
  }

  return numero.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

}
