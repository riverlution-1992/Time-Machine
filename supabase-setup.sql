-- 时光机 · Supabase 一次性初始化（在 Supabase 控制台 → SQL Editor 里整段执行）
-- 执行前请先在 Authentication → Providers 中启用 Email。

-- 相册元数据、评论、贴纸（一张文档一行，字段与原 Firestore 对齐）
create table if not exists public.photos (
  id uuid primary key,
  title text not null,
  date text not null,
  description text default '',
  season text,
  ambient text default '你们当时的声音',
  storage_path text,
  legacy_image_url text default '',
  comments jsonb default '[]'::jsonb,
  stickers jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.sense_chat_messages (
  id uuid primary key default gen_random_uuid(),
  text text default '',
  author_label text default '',
  ts timestamptz default now()
);

create table if not exists public.presence (
  id text primary key,
  uid uuid not null references auth.users (id) on delete cascade,
  last_seen timestamptz not null default now()
);

alter table public.photos enable row level security;
alter table public.sense_chat_messages enable row level security;
alter table public.presence enable row level security;

drop policy if exists "photos_authenticated" on public.photos;
create policy "photos_authenticated" on public.photos
  for all to authenticated using (true) with check (true);

drop policy if exists "sense_chat_authenticated" on public.sense_chat_messages;
create policy "sense_chat_authenticated" on public.sense_chat_messages
  for all to authenticated using (true) with check (true);

drop policy if exists "presence_select" on public.presence;
drop policy if exists "presence_insert" on public.presence;
drop policy if exists "presence_update" on public.presence;
drop policy if exists "presence_delete" on public.presence;

create policy "presence_select" on public.presence for select to authenticated using (true);
create policy "presence_insert" on public.presence for insert to authenticated with check (uid = auth.uid());
create policy "presence_update" on public.presence for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
create policy "presence_delete" on public.presence for delete to authenticated using (uid = auth.uid());

-- Realtime：订阅表变更（控制台「Database → Replication」里也可勾选）
alter publication supabase_realtime add table public.photos;
alter publication supabase_realtime add table public.sense_chat_messages;
alter publication supabase_realtime add table public.presence;

-- Storage：相册图桶（名称必须为 photos，与 cloud-supabase.js 一致）
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "photos_bucket_select" on storage.objects;
drop policy if exists "photos_bucket_insert" on storage.objects;
drop policy if exists "photos_bucket_update" on storage.objects;
drop policy if exists "photos_bucket_delete" on storage.objects;

create policy "photos_bucket_select" on storage.objects for select to authenticated using (bucket_id = 'photos');
create policy "photos_bucket_insert" on storage.objects for insert to authenticated with check (bucket_id = 'photos');
create policy "photos_bucket_update" on storage.objects for update to authenticated using (bucket_id = 'photos');
create policy "photos_bucket_delete" on storage.objects for delete to authenticated using (bucket_id = 'photos');

-- 俩人共享的自定义配乐（单行配置 + Storage 桶 audio）
create table if not exists public.shared_music (
  singleton_key text primary key,
  storage_path text,
  mime text,
  label text,
  updated_at timestamptz default now()
);

insert into public.shared_music (singleton_key, storage_path, mime, label)
values ('default', null, null, null)
on conflict (singleton_key) do nothing;

alter table public.shared_music enable row level security;

drop policy if exists "shared_music_authenticated" on public.shared_music;
create policy "shared_music_authenticated" on public.shared_music
  for all to authenticated using (true) with check (true);

alter publication supabase_realtime add table public.shared_music;

insert into storage.buckets (id, name, public)
values ('audio', 'audio', false)
on conflict (id) do nothing;

drop policy if exists "audio_bucket_select" on storage.objects;
drop policy if exists "audio_bucket_insert" on storage.objects;
drop policy if exists "audio_bucket_update" on storage.objects;
drop policy if exists "audio_bucket_delete" on storage.objects;

create policy "audio_bucket_select" on storage.objects for select to authenticated using (bucket_id = 'audio');
create policy "audio_bucket_insert" on storage.objects for insert to authenticated with check (bucket_id = 'audio');
create policy "audio_bucket_update" on storage.objects for update to authenticated using (bucket_id = 'audio');
create policy "audio_bucket_delete" on storage.objects for delete to authenticated using (bucket_id = 'audio');
