begin;

create function public.nesb_save_product(product_data jsonb, gallery_urls text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  product public.productos;
  last_position integer;
begin
  if not public.nesb_is_admin() then
    raise exception 'Administrative permission required' using errcode = '42501';
  end if;

  product := jsonb_populate_record(null::public.productos, product_data);

  if product.id is null then
    insert into public.productos (nombre, precio, categoria, marca, stock, estado, descripcion, imagen, visible)
    values (product.nombre, product.precio, product.categoria, product.marca, product.stock,
            product.estado, product.descripcion, product.imagen, true)
    returning id into product.id;
  else
    update public.productos
    set nombre = product.nombre, precio = product.precio, categoria = product.categoria,
        marca = product.marca, stock = product.stock, estado = product.estado,
        descripcion = product.descripcion, imagen = product.imagen
    where id = product.id;

    if not found then
      raise exception 'El producto ya no está disponible';
    end if;
  end if;

  select coalesce(max(orden), 0) into last_position
  from public.producto_imagenes where producto_id = product.id;

  insert into public.producto_imagenes (producto_id, imagen, orden)
  select product.id, url, last_position + ordinal::integer
  from unnest(gallery_urls) with ordinality as gallery(url, ordinal);
end;
$$;

create function public.nesb_delete_product(product_key jsonb)
returns text[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  product public.productos;
  removed_urls text[];
begin
  if not public.nesb_is_admin() then
    raise exception 'Administrative permission required' using errcode = '42501';
  end if;

  product := jsonb_populate_record(null::public.productos, product_key);

  select p.* into product from public.productos p where p.id = product.id for update;
  if not found then
    raise exception 'El producto ya no está disponible';
  end if;

  with removed_gallery as (
    delete from public.producto_imagenes where producto_id = product.id returning imagen
  )
  select array_agg(imagen::text) into removed_urls from removed_gallery;

  delete from public.productos where id = product.id;
  if not found then
    raise exception 'No se pudo eliminar el producto';
  end if;

  return array(
    select distinct url
    from unnest(array_append(removed_urls, product.imagen::text)) as removed(url)
    where url is not null
      and not exists (select 1 from public.productos where imagen = url)
      and not exists (select 1 from public.producto_imagenes where imagen = url)
  );
end;
$$;

revoke execute on function public.nesb_save_product(jsonb, text[]) from public;
revoke execute on function public.nesb_delete_product(jsonb) from public;
grant execute on function public.nesb_save_product(jsonb, text[]) to authenticated;
grant execute on function public.nesb_delete_product(jsonb) to authenticated;

commit;
