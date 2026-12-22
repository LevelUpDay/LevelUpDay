-- ☁️ Sinxron v2 (migratsiya: sync_v2). Bu fayl — ma'lumot uchun nusxa.
-- 1) todos.updated_at — server soati; device_id — qaysi qurilma yozgani
alter table public.todos add column if not exists device_id uuid;
create or replace function public._todos_touch() returns trigger language plpgsql set search_path to 'public' as $$
begin new.updated_at := clock_timestamp(); return new; end; $$;
drop trigger if exists todos_touch on public.todos;
create trigger todos_touch before insert or update on public.todos for each row execute function public._todos_touch();

-- 2) Vazifalar o'zgarishlari tarixi (30 kun, foydalanuvchiga 300 ta): eski nusxani qaytarish mumkin
create table if not exists public.todo_history (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id bigint not null,
  at timestamptz not null default now(),
  op text not null,
  device_id uuid,
  old_data jsonb,
  new_name text
);
create index if not exists todo_history_user_at on public.todo_history(user_id, id desc);
alter table public.todo_history enable row level security;
drop policy if exists todo_history_sel on public.todo_history;
create policy todo_history_sel on public.todo_history for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.todo_history from anon, authenticated;
grant select on public.todo_history to authenticated;
create or replace function public._todos_history() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'UPDATE' and new.task_data is not distinct from old.task_data then return null; end if;
  if not exists (select 1 from auth.users where id = old.user_id) then return null; end if;
  insert into todo_history(user_id, task_id, op, device_id, old_data, new_name)
  values (old.user_id, old.task_id, lower(tg_op), case when tg_op = 'UPDATE' then new.device_id end, old.task_data, case when tg_op = 'UPDATE' then left(new.task_data->>'name', 200) end);
  delete from todo_history where user_id = old.user_id and id <= (select id from todo_history where user_id = old.user_id order by id desc offset 300 limit 1);
  return null;
exception when others then return null; -- tarix hech qachon asosiy yozuvni to'xtatmasin
end; $$;
drop trigger if exists todos_history on public.todos;
create trigger todos_history after update or delete on public.todos for each row execute function public._todos_history();

-- 3) Qurilmani darhol chiqarish: sessiya serverda ham bekor qilinadi, realtime orqali qurilma darhol biladi
alter table public.account_devices add column if not exists session_id uuid;
create or replace function public._device_session() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if auth.uid() = new.user_id and (tg_op = 'INSERT' or new.last_seen is distinct from old.last_seen) then
    new.session_id := nullif(auth.jwt()->>'session_id', '')::uuid;
  end if;
  return new;
end; $$;
drop trigger if exists account_devices_session on public.account_devices;
create trigger account_devices_session before insert or update on public.account_devices for each row execute function public._device_session();
create or replace function public.sign_out_devices(p_id uuid default null) returns int
language plpgsql security definer set search_path to 'public', 'auth' as $$
declare uid uuid := auth.uid(); me uuid := nullif(auth.jwt()->>'session_id', '')::uuid; n int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if not public._mfa_ok() then raise exception 'mfa_required'; end if;
  if p_id is not null then
    delete from auth.sessions s using account_devices d where d.id = p_id and d.user_id = uid and s.id = d.session_id and s.user_id = uid and s.id is distinct from me;
    update account_devices set signed_out_at = now() where id = p_id and user_id = uid;
  else
    if me is null then raise exception 'no session'; end if;
    delete from auth.sessions where user_id = uid and id <> me;
    update account_devices set signed_out_at = now() where user_id = uid and session_id is distinct from me and signed_out_at is null;
  end if;
  get diagnostics n = row_count; return n;
end; $$;
revoke all on function public.sign_out_devices(uuid) from public, anon;
grant execute on function public.sign_out_devices(uuid) to authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'account_devices') then
    alter publication supabase_realtime add table public.account_devices;
  end if;
end $$;

-- 4) 2FA: tasdiqlangan omil bor akkauntda ma'lumot faqat kod kiritilgan (aal2) sessiyaga ochiladi. 2FA yoqmaganlarga ta'siri yo'q.
-- So'rov (PostgREST) bo'lsa bo'sh natija emas, XATO qaytadi: ilova "hammasi o'chirilgan" deb o'ylamasin. Realtime'da xato tashlanmaydi.
create or replace function public._mfa_ok() returns boolean language plpgsql stable security definer set search_path to 'public', 'auth' as $$
begin
  if coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2' then return true; end if;
  if not exists (select 1 from auth.mfa_factors where user_id = auth.uid() and status = 'verified') then return true; end if;
  if coalesce(current_setting('request.path', true), '') <> '' then raise exception 'mfa_required' using errcode = '42501'; end if;
  return false;
end; $$;
revoke all on function public._mfa_ok() from public;
grant execute on function public._mfa_ok() to authenticated, anon, service_role;
do $$ declare t text; begin
  foreach t in array array['todos','app_state','app_backups','todo_history','coin_ledger','account_devices'] loop
    execute format('drop policy if exists mfa_guard on public.%I', t);
    execute format('create policy mfa_guard on public.%I as restrictive for all to authenticated using ((select public._mfa_ok())) with check ((select public._mfa_ok()))', t);
  end loop;
end $$;

-- 5) QR bilan kirish: bir martalik kod (2 daqiqa), faqat edge function (service role) o'qiydi
create table if not exists public.device_link_codes (
  code_hash text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
alter table public.device_link_codes enable row level security;
revoke all on public.device_link_codes from anon, authenticated;

-- 6) Tungi server zaxirasi: ilova ochilmasa ham, oxirgi zaxiradan keyin o'zgargan akkauntlar uchun
create or replace function public._nightly_backups() returns int language plpgsql security definer set search_path to 'public' as $$
declare n int; d date := (now() at time zone 'utc')::date;
begin
  insert into app_backups(user_id, slot, day, data, tasks, info, created_at)
  select a.user_id, ((d - date '1970-01-01') % 30)::smallint, d, a.data, coalesce(t.tasks, '[]'::jsonb),
         jsonb_build_object('tasks', coalesce(t.n, 0), 'goals', case when jsonb_typeof(a.data->'goals') = 'array' then jsonb_array_length(a.data->'goals') else 0 end,
           'rewards', case when jsonb_typeof(a.data->'rewards') = 'array' then jsonb_array_length(a.data->'rewards') else 0 end, 'auto', true), now()
  from app_state a
  left join lateral (select jsonb_agg(task_data order by order_index) tasks, count(*) n, max(updated_at) m from todos where user_id = a.user_id) t on true
  where greatest(a.updated_at, coalesce(t.m, a.updated_at)) > coalesce((select max(created_at) from app_backups b where b.user_id = a.user_id), '-infinity')
    and not exists (select 1 from app_backups b where b.user_id = a.user_id and b.day = d)
  on conflict (user_id, slot) do update set day = excluded.day, data = excluded.data, tasks = excluded.tasks, info = excluded.info, created_at = excluded.created_at
    where app_backups.day < excluded.day;
  get diagnostics n = row_count;
  delete from todo_history where at < now() - interval '30 days';
  delete from device_link_codes where expires_at < now();
  return n;
end; $$;
revoke all on function public._nightly_backups() from public, anon, authenticated;
select cron.schedule('nightly-backups', '40 21 * * *', 'select public._nightly_backups()');
