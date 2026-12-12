begin;

create or replace function public.nesb_save_manual_gallery(product_data jsonb, gallery_urls text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  product public.productos;
begin
  if not public.nesb_is_admin() then
    raise exception 'Administrative permission required' using errcode = '42501';
  end if;

  product := jsonb_populate_record(null::public.productos, product_data);

  if product.colores is null or jsonb_typeof(product.colores) <> 'array' then
    raise exception 'La lista de colores no es válida' using errcode = '22023';
  end if;

  if exists (
    select 1 from jsonb_array_elements(product.colores) as colores(color)
    where coalesce(btrim(color ->> 'nombre'), '') = ''
      or coalesce(color ->> 'codigo', '') !~ '^#[[:xdigit:]]{6}$'
      or coalesce(btrim(color ->> 'imagen'), '') = ''
      or jsonb_typeof(color -> 'disponible') is distinct from 'boolean'
  ) then
    raise exception 'Cada color requiere un nombre, un código, una foto y disponibilidad' using errcode = '22023';
  end if;

  if product.id is null then
    insert into public.productos (nombre, precio, categoria, marca, stock, estado, descripcion, imagen, visible, tallas, colores, descuento_porcentaje)
    values (product.nombre, product.precio, product.categoria, product.marca, product.stock,
            product.estado, product.descripcion, product.imagen, true, product.tallas, product.colores, product.descuento_porcentaje)
    returning id into product.id;
  else
    update public.productos
    set nombre = product.nombre, precio = product.precio, categoria = product.categoria,
        marca = product.marca, stock = product.stock, estado = product.estado,
        descripcion = product.descripcion, imagen = product.imagen,
        tallas = product.tallas, colores = product.colores, descuento_porcentaje = product.descuento_porcentaje
    where id = product.id;

    if not found then
      raise exception 'El producto ya no está disponible';
    end if;
  end if;
  if coalesce(cardinality(gallery_urls), 0) > 16 then
    raise exception 'La galería admite hasta 16 fotos secundarias';
  end if;
  delete from public.producto_imagenes where producto_id = product.id;
  insert into public.producto_imagenes (producto_id, imagen, orden)
  select product.id, url, posicion::integer
  from unnest(gallery_urls) with ordinality as fotos(url, posicion);
end;
$$;


revoke execute on function public.nesb_save_manual_gallery(jsonb, text[]) from public, anon;
grant execute on function public.nesb_save_manual_gallery(jsonb, text[]) to authenticated;

commit;
