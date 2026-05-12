-- 已在运行的项目：在 SQL Editor 执行（若某表已在 Realtime publication，删掉对应 alter publication 一行）
-- 自定义配乐多端同步：shared_music 表 + audio 存储桶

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
