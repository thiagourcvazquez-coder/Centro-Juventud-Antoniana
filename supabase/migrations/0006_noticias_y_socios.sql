-- Noticias y categorías de socios: el panel /admin pasa de tienda a CMS institucional.

-- 1. Tabla de Noticias
create table public.noticias (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  slug text not null unique,
  bajada text,
  contenido text not null,
  imagen_url text,
  categoria text not null default 'Institucional',
  destacada boolean default false,
  publicada boolean default true,
  fecha_publicacion timestamptz default timezone('utc'::text, now()),
  created_at timestamptz default timezone('utc'::text, now()),
  updated_at timestamptz default timezone('utc'::text, now())
);

-- RLS para noticias
alter table public.noticias enable row level security;
create policy "Noticias publicas para todos" on public.noticias
  for select using (publicada = true);
create policy "Solo admin edita noticias" on public.noticias
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 2. Tabla de Categorías de Socios
create table public.categorias_socios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  precio_mensual numeric(10,2) not null default 0,
  beneficios text[] not null default '{}',
  orden integer default 0,
  activa boolean default true,
  created_at timestamptz default timezone('utc'::text, now())
);

-- RLS para categorias_socios
alter table public.categorias_socios enable row level security;
create policy "Categorias visibles para todos" on public.categorias_socios
  for select using (activa = true);
create policy "Solo admin edita categorias" on public.categorias_socios
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 3. Carga inicial (Seed) con valores oficiales
insert into public.categorias_socios (nombre, descripcion, precio_mensual, beneficios, orden) values
  ('Socio Activo', 'A partir de los 18 años. Suma antigüedad social.', 20000.00, array['Acceso a la cancha', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Voto en asambleas'], 1),
  ('Socio Menor', 'De 0 a 17 años inclusive.', 15000.00, array['Acceso a la cancha', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Actividades formativas'], 2),
  ('Socio Vitalicio', 'Para socios que cumplieron la antigüedad requerida por estatuto.', 0.00, array['Acceso vitalicio al club y estadio', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Plenos derechos sociales'], 3);

-- 4. Bucket público para imágenes de noticias (lo usa el selector del admin)
insert into storage.buckets (id, name, public)
values ('noticias', 'noticias', true)
on conflict (id) do nothing;

create policy "Imagenes de noticias publicas" on storage.objects
  for select using (bucket_id = 'noticias');
create policy "Admin sube imagenes de noticias" on storage.objects
  for insert to authenticated with check (bucket_id = 'noticias');
create policy "Admin edita imagenes de noticias" on storage.objects
  for update to authenticated using (bucket_id = 'noticias');
create policy "Admin borra imagenes de noticias" on storage.objects
  for delete to authenticated using (bucket_id = 'noticias');
