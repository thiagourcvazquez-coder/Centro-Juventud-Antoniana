-- Horarios de secretaría: se muestran en la portada y en el pie de página. Los edita el admin desde el panel.
-- Cada fila es un grupo de días con hasta dos turnos (HH:MM). Sin turnos, la web lo muestra como Cerrado.

create table public.horarios_secretaria (
  id uuid primary key default gen_random_uuid(),
  dias text not null,
  desde_1 text check (desde_1 ~ '^\d{2}:\d{2}$'),
  hasta_1 text check (hasta_1 ~ '^\d{2}:\d{2}$'),
  desde_2 text check (desde_2 ~ '^\d{2}:\d{2}$'),
  hasta_2 text check (hasta_2 ~ '^\d{2}:\d{2}$'),
  orden integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.horarios_secretaria enable row level security;
create policy "Horarios visibles para todos" on public.horarios_secretaria for select using (true);
create policy "Admin edita horarios" on public.horarios_secretaria
  for all to authenticated using (public.es_staff()) with check (public.es_staff());

insert into public.horarios_secretaria (dias, desde_1, hasta_1, desde_2, hasta_2, orden) values
  ('Miércoles a viernes', '09:00', '13:00', '17:00', '21:00', 1),
  ('Sábados', '09:00', '13:00', '16:00', '20:00', 2),
  ('Domingos', '10:00', '13:00', null, null, 3),
  ('Lunes y martes', null, null, null, null, 4);
