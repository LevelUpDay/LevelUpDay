-- 🖼 Vazifa rasmlari (yopiq "task-img" ombori) va 📅 kalendar obunasi (2026-12-23 da ishga tushirilgan)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('task-img', 'task-img', false, 3145728, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;

create or replace function public.task_img_quota_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (select count(*) from storage.objects o where o.bucket_id = 'task-img' and (storage.foldername(o.name))[1] = auth.uid()::text) < 200;
$$;
revoke all on function public.task_img_quota_ok() from public, anon;
grant execute on function public.task_img_quota_ok() to authenticated;

drop policy if exists task_img_insert on storage.objects;
create policy task_img_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'task-img' and (storage.foldername(name))[1] = auth.uid()::text and public.task_img_quota_ok());
drop policy if exists task_img_read on storage.objects;
create policy task_img_read on storage.objects for select to authenticated
  using (bucket_id = 'task-img' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists task_img_delete on storage.objects;
create policy task_img_delete on storage.objects for delete to authenticated
  using (bucket_id = 'task-img' and (storage.foldername(name))[1] = auth.uid()::text);

create table if not exists public.calendar_feeds (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token text not null unique check (token ~ '^[0-9a-f]{64}$'),
  tz text not null default 'Asia/Tashkent' check (char_length(tz) <= 64),
  lang text not null default 'uz' check (lang in ('uz','en','ru')),
  created_at timestamptz not null default now()
);
alter table public.calendar_feeds enable row level security;
revoke all on public.calendar_feeds from public, anon, authenticated;
grant select on public.calendar_feeds to service_role;

-- on: yoqish (kalit bor bo'lsa o'sha qoladi), reset: yangi kalit, off: o'chirish, get: o'qish
create or replace function public.calendar_feed(p_action text, p_tz text default null, p_lang text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tk text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_action = 'off' then delete from public.calendar_feeds where user_id = uid; return null; end if;
  if p_action = 'get' then return (select token from public.calendar_feeds where user_id = uid); end if;
  if p_action not in ('on','reset') then raise exception 'bad action'; end if;
  tk := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.calendar_feeds as c (user_id, token, tz, lang)
  values (uid, tk, coalesce((select name from pg_catalog.pg_timezone_names where name = p_tz limit 1), 'Asia/Tashkent'), case when p_lang in ('uz','en','ru') then p_lang else 'uz' end)
  on conflict (user_id) do update set tz = excluded.tz, lang = excluded.lang, token = case when p_action = 'reset' then excluded.token else c.token end;
  return (select token from public.calendar_feeds where user_id = uid);
end $$;
revoke all on function public.calendar_feed(text, text, text) from public, anon;
grant execute on function public.calendar_feed(text, text, text) to authenticated;
