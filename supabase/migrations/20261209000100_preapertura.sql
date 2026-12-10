begin;

create table public.preapertura (
  id smallint primary key default 1 check (id = 1),
  activo boolean not null,
  apertura_en timestamptz not null check (isfinite(apertura_en))
);

insert into public.preapertura (activo, apertura_en)
values (true, '2026-12-20T08:00:00-05:00');

alter table public.preapertura enable row level security;

revoke all on public.preapertura from public, anon, authenticated;
grant select on public.preapertura to anon, authenticated;
grant update (activo, apertura_en) on public.preapertura to authenticated;

create policy preapertura_lectura
on public.preapertura for select to anon, authenticated using (true);

create policy preapertura_actualizacion
on public.preapertura for update to authenticated
using ((select public.nesb_is_admin()))
with check ((select public.nesb_is_admin()));

create function public.consultar_preapertura()
returns table (activo boolean, apertura_en timestamptz, hora_servidor timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.activo, p.apertura_en, statement_timestamp()
  from public.preapertura as p
  where p.id = 1;
$$;

revoke all on function public.consultar_preapertura() from public;
grant execute on function public.consultar_preapertura() to anon, authenticated;

commit;
