-- Consultas del formulario de contacto: respaldo de cada mensaje aunque falle el email.
-- Solo el servidor (service role) inserta; el admin autenticado lee y gestiona.
create table public.consultas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text not null,
  mensaje text not null,
  asunto text,
  email_enviado boolean not null default false,
  leida boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.consultas enable row level security;
create policy "Admin gestiona consultas" on public.consultas
  for all to authenticated using (true) with check (true);

create index consultas_created_at_idx on public.consultas (created_at desc);
