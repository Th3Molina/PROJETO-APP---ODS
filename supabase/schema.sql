-- AquaReport - banco Supabase/PostgreSQL
-- Execute este arquivo no Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

-- 1) Tabela principal de denúncias
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'outro' check (category in ('vazamento', 'rio_poluido', 'bueiro_entupido', 'esgoto', 'outro')),
  status text not null default 'pendente' check (status in ('pendente', 'em_analise', 'resolvido')),
  severity int not null default 3 check (severity between 1 and 5),
  image_url text,
  image_path text,
  latitude double precision not null,
  longitude double precision not null,
  address text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists reports_created_at_idx on public.reports (created_at desc);
create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_category_idx on public.reports (category);
create index if not exists reports_user_id_idx on public.reports (user_id);

alter table public.reports enable row level security;

-- As denúncias ficam visíveis para todos os usuários autenticados, como feed comunitário.
drop policy if exists "reports_select_authenticated" on public.reports;
create policy "reports_select_authenticated"
on public.reports for select
to authenticated
using (true);

-- Cada usuário cadastrado pode criar denúncias em seu próprio nome.
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
on public.reports for insert
to authenticated
with check (auth.uid() = user_id);

-- Cada usuário pode atualizar o status de suas próprias denúncias.
drop policy if exists "reports_update_own" on public.reports;
create policy "reports_update_own"
on public.reports for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- 2) Storage para fotos das denúncias
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reports',
  'reports',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Leitura pública das imagens do bucket reports.
drop policy if exists "reports_storage_select_public" on storage.objects;
create policy "reports_storage_select_public"
on storage.objects for select
to public
using (bucket_id = 'reports');

-- Upload permitido somente dentro da pasta do próprio usuário: userId/arquivo.jpg
drop policy if exists "reports_storage_insert_own_folder" on storage.objects;
create policy "reports_storage_insert_own_folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'reports'
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Atualização/deleção opcional para o próprio dono do arquivo.
drop policy if exists "reports_storage_update_own_folder" on storage.objects;
create policy "reports_storage_update_own_folder"
on storage.objects for update
to authenticated
using (
  bucket_id = 'reports'
  and auth.uid()::text = (storage.foldername(name))[1]
)
with check (
  bucket_id = 'reports'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "reports_storage_delete_own_folder" on storage.objects;
create policy "reports_storage_delete_own_folder"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'reports'
  and auth.uid()::text = (storage.foldername(name))[1]
);
