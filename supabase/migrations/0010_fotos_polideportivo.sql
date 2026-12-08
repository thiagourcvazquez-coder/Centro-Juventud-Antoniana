-- Fotos del carrusel de cada disciplina en /polideportivo. Las suben y encuadran prensa y admin desde el panel.
-- pos_x / pos_y: punto de la foto que queda a la vista (0 a 100). zoom: 1 = sin acercar.
-- Los archivos van al bucket 'noticias' (carpeta polideportivo/), que ya permite subir a usuarios del panel.

create table public.fotos_polideportivo (
  id uuid primary key default gen_random_uuid(),
  disciplina text not null,
  url text not null,
  pos_x real not null default 50 check (pos_x between 0 and 100),
  pos_y real not null default 50 check (pos_y between 0 and 100),
  zoom real not null default 1 check (zoom between 1 and 3),
  orden integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.fotos_polideportivo enable row level security;
create policy "Fotos del polideportivo visibles para todos" on public.fotos_polideportivo
  for select using (true);
-- Sin es_staff(): prensa también las gestiona.
create policy "Panel gestiona fotos del polideportivo" on public.fotos_polideportivo
  for all to authenticated using (true) with check (true);

-- Las fotos que ya tenía la página.
insert into public.fotos_polideportivo (disciplina, url, orden) values
  ('futbol', '/images/futbol.jpg', 1),
  ('futbol', '/images/futbol2.jpg', 2),
  ('futbol', '/images/femenino.webp', 3),
  ('futbol', '/images/femenino2.webp', 4),
  ('escuela', '/images/inferiores3.jpg', 1),
  ('escuela', '/images/inferiores4.jpg', 2),
  ('escuela', '/images/inferiores.jpg', 3),
  ('escuela', '/images/inferiores2.jpg', 4),
  ('voley', '/images/voley1.jpg', 1),
  ('voley', '/images/voley2.jpg', 2),
  ('voley', '/images/voley3.jpg', 3),
  ('voley', '/images/voley4.jpg', 4),
  ('hockey', '/images/hockey1.jpg', 1),
  ('hockey', '/images/hockey2.jpg', 2),
  ('hockey', '/images/hockey3.jpg', 3),
  ('hockey', '/images/hockey4.jpg', 4),
  ('futsal', '/images/futsal.jpg', 1),
  ('futsal', '/images/futsal2.jpg', 2),
  ('futsal', '/images/futsal3.jpg', 3),
  ('futsal', '/images/futsal4.jpg', 4);
