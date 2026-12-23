-- 💬 Fikrga rasm biriktirish (2026-12-23 da ishga tushirilgan)
alter table public.feedback add column if not exists images text[];
alter table public.feedback drop constraint if exists feedback_images_check;
alter table public.feedback add constraint feedback_images_check check (images is null or (cardinality(images) between 1 and 4 and array_position(images, null) is null and char_length(array_to_string(images, ',')) <= 600));

drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback for insert to anon, authenticated
  with check (status = 'new' and (user_id is null or user_id = auth.uid())
    and (images is null or (user_id = auth.uid() and not exists (select 1 from unnest(images) x where x not like auth.uid()::text || '/%'))));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feedback', 'feedback', false, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Bitta foydalanuvchiga ko'pi bilan 60 ta rasm
create or replace function public.fb_img_quota_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (select count(*) from storage.objects o where o.bucket_id = 'feedback' and (storage.foldername(o.name))[1] = auth.uid()::text) < 60;
$$;
revoke all on function public.fb_img_quota_ok() from public, anon;
grant execute on function public.fb_img_quota_ok() to authenticated;

drop policy if exists feedback_img_insert on storage.objects;
create policy feedback_img_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'feedback' and (storage.foldername(name))[1] = auth.uid()::text and public.fb_img_quota_ok());
drop policy if exists feedback_img_read on storage.objects;
create policy feedback_img_read on storage.objects for select to authenticated
  using (bucket_id = 'feedback' and ((storage.foldername(name))[1] = auth.uid()::text or public.am_i_admin()));
drop policy if exists feedback_img_delete on storage.objects;
create policy feedback_img_delete on storage.objects for delete to authenticated
  using (bucket_id = 'feedback' and ((storage.foldername(name))[1] = auth.uid()::text or public.am_i_admin()));

drop function if exists public.get_my_feedback();
create function public.get_my_feedback()
returns table(id bigint, kind text, message text, status text, admin_reply text, replied_at timestamptz, reply_seen boolean, created_at timestamptz, images text[])
language sql stable security definer set search_path = 'public' as $$
  select f.id, f.kind, f.message, f.status, f.admin_reply, f.replied_at, f.reply_seen, f.created_at, f.images
  from feedback f where f.user_id = auth.uid() order by f.created_at desc limit 50;
$$;
revoke all on function public.get_my_feedback() from public, anon;
grant execute on function public.get_my_feedback() to authenticated;
