-- 0012: cierra el panel a cuentas sin rol.
-- Antes, cualquier cuenta logueada (incluida una que alguien registre por su cuenta con la clave pública)
-- contaba como admin: leía consultas y clientes, editaba noticias y subía archivos.
-- Ahora el rol va explícito en app_metadata.rol ('admin' o 'prensa', solo lo asigna el service role)
-- y una cuenta sin rol no puede nada.
--
-- EJECUTAR EN: Supabase -> SQL Editor (todo junto). Antes, apagar "Allow new users to sign up".

begin;

-- 1. Las cuentas que ya existen sin rol eran los admins: se les deja el rol escrito.
--    (Revisado el 2026-12-10: no hay cuentas desconocidas.)
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"rol":"admin"}'::jsonb
where coalesce(raw_app_meta_data ->> 'rol', '') = '';

-- 2. Roles explícitos: sin rol = sin acceso.
create or replace function public.es_staff() returns boolean
language sql stable set search_path = '' as $$
  select auth.role() = 'authenticated'
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'rol', '') = 'admin'
$$;

create or replace function public.es_panel() returns boolean
language sql stable set search_path = '' as $$
  select auth.role() = 'authenticated'
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'rol', '') in ('admin', 'prensa')
$$;

-- 3. Políticas que dejaban pasar a cualquier cuenta logueada.
drop policy if exists "Solo admin edita noticias" on public.noticias;
create policy "Panel edita noticias" on public.noticias
  for all to authenticated using (public.es_panel()) with check (public.es_panel());

drop policy if exists "Solo admin edita categorias" on public.categorias_socios;
create policy "Admin edita categorias" on public.categorias_socios
  for all to authenticated using (public.es_staff()) with check (public.es_staff());

drop policy if exists "Admin gestiona consultas" on public.consultas;
create policy "Admin gestiona consultas" on public.consultas
  for all to authenticated using (public.es_staff()) with check (public.es_staff());

drop policy if exists "Panel gestiona fotos del polideportivo" on public.fotos_polideportivo;
create policy "Panel gestiona fotos del polideportivo" on public.fotos_polideportivo
  for all to authenticated using (public.es_panel()) with check (public.es_panel());

-- 4. Archivos: solo el panel sube, edita o borra; solo imágenes y hasta 20 MB.
drop policy if exists "Admin sube imagenes de noticias" on storage.objects;
drop policy if exists "Admin edita imagenes de noticias" on storage.objects;
drop policy if exists "Admin borra imagenes de noticias" on storage.objects;
create policy "Panel sube imagenes de noticias" on storage.objects
  for insert to authenticated with check (bucket_id = 'noticias' and public.es_panel());
create policy "Panel edita imagenes de noticias" on storage.objects
  for update to authenticated using (bucket_id = 'noticias' and public.es_panel())
  with check (bucket_id = 'noticias' and public.es_panel());
create policy "Panel borra imagenes de noticias" on storage.objects
  for delete to authenticated using (bucket_id = 'noticias' and public.es_panel());

update storage.buckets
set file_size_limit = 20 * 1024 * 1024,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
where id = 'noticias';

-- 5. Tablas de la tienda vieja (no están en las migraciones): candado extra por encima de lo que tengan.
--    Restrictivas = se suman a las políticas existentes. El service role (servidor) no se ve afectado.
do $$
declare t text; cmd text;
begin
  foreach t in array array['clientes', 'ventas', 'ordenes'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "Solo admin" on public.%I', t);
      execute format('create policy "Solo admin" on public.%I as restrictive for all to anon, authenticated
        using (public.es_staff()) with check (public.es_staff())', t);
    end if;
  end loop;
  -- productos: se sigue leyendo público, pero nadie de afuera escribe.
  if to_regclass('public.productos') is not null then
    foreach cmd in array array['insert', 'update', 'delete'] loop
      execute format('drop policy if exists "Solo admin %s" on public.productos', cmd);
      if cmd = 'insert' then
        execute 'create policy "Solo admin insert" on public.productos as restrictive for insert to anon, authenticated with check (public.es_staff())';
      else
        execute format('create policy "Solo admin %s" on public.productos as restrictive for %s to anon, authenticated using (public.es_staff())', cmd, cmd);
      end if;
    end loop;
  end if;
end $$;

-- 6. RPC de la tienda vieja: que no se pueda llamar desde afuera con la clave pública.
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('registrar_venta')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

commit;

-- Verificación (correr aparte y mirar el resultado):
-- select tablename, policyname, permissive, roles, cmd, qual from pg_policies
--   where schemaname in ('public', 'storage') order by tablename, policyname;
-- select email, raw_app_meta_data ->> 'rol' as rol from auth.users;
