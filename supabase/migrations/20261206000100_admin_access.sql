begin;

-- app_metadata is managed by Supabase Auth administrators.
create function public.nesb_is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    auth.jwt() -> 'app_metadata' -> 'nesb_admin' = 'true'::jsonb,
    false
  );
$$;

do $$
declare
  tabla text;
begin
  foreach tabla in array array['productos', 'producto_imagenes', 'carousel', 'fondo']
  loop
    execute format('alter table public.%I enable row level security', tabla);
    execute format(
      'create policy nesb_catalog_read on public.%I for select to anon, authenticated using (%s)',
      tabla,
      case tabla
        when 'carousel' then 'visible is true'
        when 'fondo' then 'activo is true'
        else 'true'
      end
    );
    execute format(
      'create policy nesb_admin_access on public.%I for all to authenticated using ((select public.nesb_is_admin())) with check ((select public.nesb_is_admin()))',
      tabla
    );

    -- Restrictive policies also constrain existing permissive write policies.
    execute format(
      'create policy nesb_admin_insert on public.%I as restrictive for insert to anon, authenticated with check ((select public.nesb_is_admin()))',
      tabla
    );
    execute format(
      'create policy nesb_admin_update on public.%I as restrictive for update to anon, authenticated using ((select public.nesb_is_admin())) with check ((select public.nesb_is_admin()))',
      tabla
    );
    execute format(
      'create policy nesb_admin_delete on public.%I as restrictive for delete to anon, authenticated using ((select public.nesb_is_admin()))',
      tabla
    );
  end loop;
end;
$$;

-- Public image URLs continue to work through the public buckets.
create policy nesb_storage_admin_access
on storage.objects for all to authenticated
using (bucket_id in ('productos', 'fondos', 'carousel') and (select public.nesb_is_admin()))
with check (bucket_id in ('productos', 'fondos', 'carousel') and (select public.nesb_is_admin()));

create policy nesb_storage_admin_insert
on storage.objects as restrictive for insert to anon, authenticated
with check (bucket_id not in ('productos', 'fondos', 'carousel') or (select public.nesb_is_admin()));

create policy nesb_storage_admin_update
on storage.objects as restrictive for update to anon, authenticated
using (bucket_id not in ('productos', 'fondos', 'carousel') or (select public.nesb_is_admin()))
with check (bucket_id not in ('productos', 'fondos', 'carousel') or (select public.nesb_is_admin()));

create policy nesb_storage_admin_delete
on storage.objects as restrictive for delete to anon, authenticated
using (bucket_id not in ('productos', 'fondos', 'carousel') or (select public.nesb_is_admin()));

commit;
