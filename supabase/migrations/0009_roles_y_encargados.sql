-- Roles del panel y encargados del polideportivo.
-- El rol va en app_metadata.rol (solo lo puede asignar el service role). Sin rol = admin completo.
-- 'prensa' solo gestiona noticias: no ve consultas, socios ni clientes.

create or replace function public.es_staff() returns boolean
language sql stable as $$
  select auth.role() = 'authenticated'
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'rol', 'admin') <> 'prensa'
$$;

-- Políticas restrictivas: se suman (AND) a las existentes sin reemplazarlas.
create policy "Prensa no ve consultas" on public.consultas
  as restrictive for all to authenticated using (public.es_staff()) with check (public.es_staff());
create policy "Prensa no edita socios" on public.categorias_socios
  as restrictive for all to authenticated using (public.es_staff()) with check (public.es_staff());
do $$ begin
  if to_regclass('public.clientes') is not null then
    execute 'create policy "Prensa no ve clientes" on public.clientes
      as restrictive for all to authenticated using (public.es_staff()) with check (public.es_staff())';
  end if;
end $$;

-- Encargados: el botón "Contactar al encargado" abre su WhatsApp (teléfono solo dígitos, con 549).
create table public.encargados (
  clave text primary key,
  disciplina text not null,
  nombre text not null default '',
  telefono text not null default '',
  orden integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.encargados enable row level security;
create policy "Encargados visibles para todos" on public.encargados for select using (true);
create policy "Admin edita encargados" on public.encargados
  for all to authenticated using (public.es_staff()) with check (public.es_staff());

insert into public.encargados (clave, disciplina, nombre, telefono, orden) values
  ('futbol', 'Fútbol Femenino', 'Lucía', '5493876014325', 1),
  ('escuela', 'Inferiores', 'Mauro Arroyo', '5493874668119', 2),
  ('voley', 'Voley', 'Valeria', '5493875003864', 3),
  ('hockey', 'Hockey', 'Laura', '5493875779509', 4),
  ('futsal', 'Futsal', 'Analía Castellanos', '5493875139655', 5);
