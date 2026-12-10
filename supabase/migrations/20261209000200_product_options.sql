begin;

alter table public.productos
  add column if not exists tallas text[] not null default '{}',
  add column if not exists colores jsonb not null default '[]';

do $$
declare
  tipo_tallas regtype;
  tipo_colores regtype;
begin
  select atttypid into tipo_tallas
  from pg_attribute
  where attrelid = 'public.productos'::regclass and attname = 'tallas' and not attisdropped;

  select atttypid into tipo_colores
  from pg_attribute
  where attrelid = 'public.productos'::regclass and attname = 'colores' and not attisdropped;

  if tipo_tallas is distinct from 'text[]'::regtype
    or tipo_colores is distinct from 'jsonb'::regtype then
    raise exception 'Tipos incompatibles en productos (tallas: %, colores: %). Se requieren text[] y jsonb.', tipo_tallas, tipo_colores;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.productos'::regclass and conname = 'productos_colores_check'
  ) then
    alter table public.productos
      add constraint productos_colores_check check (jsonb_typeof(colores) = 'array');
  end if;
end;
$$;

update public.productos
set tallas = coalesce(tallas, '{}'::text[]),
    colores = coalesce(colores, '[]'::jsonb)
where tallas is null or colores is null;

alter table public.productos
  alter column tallas set default '{}',
  alter column tallas set not null,
  alter column colores set default '[]',
  alter column colores set not null;

create or replace function public.nesb_save_product_options(product_data jsonb)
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
    insert into public.productos (nombre, precio, categoria, marca, stock, estado, descripcion, imagen, visible, tallas, colores)
    values (product.nombre, product.precio, product.categoria, product.marca, product.stock,
            product.estado, product.descripcion, product.imagen, true, product.tallas, product.colores);
  else
    update public.productos
    set nombre = product.nombre, precio = product.precio, categoria = product.categoria,
        marca = product.marca, stock = product.stock, estado = product.estado,
        descripcion = product.descripcion, imagen = product.imagen,
        tallas = product.tallas, colores = product.colores
    where id = product.id;

    if not found then
      raise exception 'El producto ya no está disponible';
    end if;
  end if;
end;
$$;

create or replace function public.nesb_delete_product(product_key jsonb)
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
    select removed.url from (
      select unnest(array_append(removed_urls, product.imagen::text)) as url
      union
      select color ->> 'imagen' from jsonb_array_elements(product.colores) as colores(color)
    ) as removed
    where removed.url is not null
      and not exists (select 1 from public.productos where imagen = removed.url)
      and not exists (select 1 from public.producto_imagenes where imagen = removed.url)
      and not exists (
        select 1 from public.productos p
        cross join lateral jsonb_array_elements(p.colores) as colores(color)
        where color ->> 'imagen' = removed.url
      )
  );
end;
$$;

revoke execute on function public.nesb_save_product_options(jsonb) from public, anon;
grant execute on function public.nesb_save_product_options(jsonb) to authenticated;
revoke execute on function public.nesb_delete_product(jsonb) from public, anon;
grant execute on function public.nesb_delete_product(jsonb) to authenticated;

commit;
