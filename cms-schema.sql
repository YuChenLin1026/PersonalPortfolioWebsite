-- Run once in the SQL Editor of your own Supabase project.
-- No passwords or service-role keys are used by the browser application.
begin;
create table if not exists public.cms_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.cms_admins enable row level security;
revoke all on public.cms_admins from anon, authenticated;
grant select on public.cms_admins to authenticated;
drop policy if exists cms_admin_self on public.cms_admins;
create policy cms_admin_self on public.cms_admins for select to authenticated using (user_id = auth.uid());

create or replace function public.cms_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cms_admins where user_id = auth.uid());
$$;
revoke all on function public.cms_is_admin() from public;
grant execute on function public.cms_is_admin() to authenticated;

create table if not exists public.cms_drafts (
  id integer primary key check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision integer not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.cms_public (
  id integer primary key check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision integer not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.cms_revisions (
  id bigint generated always as identity primary key,
  data jsonb not null,
  revision integer not null,
  action text not null,
  actor uuid not null,
  created_at timestamptz not null default now()
);
alter table public.cms_drafts enable row level security;
alter table public.cms_public enable row level security;
alter table public.cms_revisions enable row level security;
revoke all on public.cms_drafts, public.cms_public, public.cms_revisions from anon, authenticated;
grant select on public.cms_public to anon, authenticated;
grant select on public.cms_drafts, public.cms_revisions to authenticated;
drop policy if exists cms_read_public on public.cms_public;
create policy cms_read_public on public.cms_public for select to anon, authenticated using (true);
drop policy if exists cms_read_draft on public.cms_drafts;
create policy cms_read_draft on public.cms_drafts for select to authenticated using (public.cms_is_admin());
drop policy if exists cms_read_revisions on public.cms_revisions;
create policy cms_read_revisions on public.cms_revisions for select to authenticated using (public.cms_is_admin());

create or replace function public.cms_validate(p_data jsonb) returns void
language plpgsql set search_path = '' as $$
begin
  if p_data is null or octet_length(p_data::text) > 15728640
     or (p_data->>'version') is distinct from '1'
     or jsonb_typeof(p_data->'works') is distinct from 'array'
     or jsonb_typeof(p_data->'translations'->'zh') is distinct from 'object'
     or jsonb_typeof(p_data->'translations'->'en') is distinct from 'object'
     or jsonb_typeof(p_data->'competitionZh') is distinct from 'array'
     or jsonb_typeof(p_data->'competitionEn') is distinct from 'array'
     or jsonb_typeof(p_data->'projectZh') is distinct from 'array'
     or jsonb_typeof(p_data->'projectEn') is distinct from 'array' then
    raise exception 'CMS_INVALID_DOCUMENT';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_data->'works') w
    where w->>'id' is null or w->>'section' is null or w->>'status' is null
      or w->>'section' not in ('main','more')
      or w->>'status' not in ('published','draft','archived')
      or jsonb_typeof(w->'zh') is distinct from 'object'
      or jsonb_typeof(w->'en') is distinct from 'object'
      or (w->>'section' = 'main' and w->>'id' !~ '^[1-9][0-9]*$')
      or (w->>'section' = 'more' and w->>'id' !~ '^m[1-9][0-9]*$')
  ) then raise exception 'CMS_INVALID_WORK'; end if;
  if exists (
    select 1 from jsonb_array_elements(p_data->'works') w
    group by w->>'section', w->>'id' having count(*) > 1
  ) then raise exception 'CMS_DUPLICATE_WORK'; end if;
end;
$$;
revoke all on function public.cms_validate(jsonb) from public;

create or replace function public.cms_save(p_data jsonb, p_expected integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare current_revision integer; next_revision integer; stamp timestamptz := now();
begin
  if not public.cms_is_admin() then raise exception 'CMS_FORBIDDEN' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(74291071);
  perform public.cms_validate(p_data);
  select revision into current_revision from public.cms_drafts where id = 1;
  if coalesce(current_revision,0) is distinct from p_expected then raise exception 'CMS_CONFLICT'; end if;
  next_revision := coalesce(current_revision,0) + 1;
  insert into public.cms_drafts(id,data,revision,updated_at) values (1,p_data,next_revision,stamp)
    on conflict (id) do update set data = excluded.data, revision = excluded.revision, updated_at = excluded.updated_at;
  insert into public.cms_revisions(data,revision,action,actor) values(p_data,next_revision,'save',auth.uid());
  return jsonb_build_object('revision',next_revision,'updated_at',stamp);
end;
$$;
revoke all on function public.cms_save(jsonb,integer) from public;
grant execute on function public.cms_save(jsonb,integer) to authenticated;

create or replace function public.cms_publish(p_expected integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare current_data jsonb; current_revision integer; visible_data jsonb; stamp timestamptz := now();
begin
  if not public.cms_is_admin() then raise exception 'CMS_FORBIDDEN' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(74291071);
  select data, revision into current_data,current_revision from public.cms_drafts where id = 1;
  if current_revision is null or current_revision is distinct from p_expected then raise exception 'CMS_CONFLICT'; end if;
  perform public.cms_validate(current_data);
  visible_data := jsonb_set(current_data,'{works}',coalesce((
    select jsonb_agg(w.value order by w.ordinality)
    from jsonb_array_elements(current_data->'works') with ordinality w(value,ordinality)
    where w.value->>'status' = 'published'
  ),'[]'::jsonb));
  insert into public.cms_public(id,data,revision,updated_at) values(1,visible_data,current_revision,stamp)
    on conflict (id) do update set data = excluded.data,revision = excluded.revision,updated_at = excluded.updated_at;
  insert into public.cms_revisions(data,revision,action,actor) values(visible_data,current_revision,'publish',auth.uid());
  return jsonb_build_object('revision',current_revision,'updated_at',stamp);
end;
$$;
revoke all on function public.cms_publish(integer) from public;
grant execute on function public.cms_publish(integer) to authenticated;

-- Portfolio files are public by URL; draft text remains private in cms_drafts.
-- Uploads use random filenames and never overwrite an existing object.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-media','portfolio-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','application/pdf','video/mp4'])
on conflict(id) do nothing;
drop policy if exists cms_upload_media on storage.objects;
create policy cms_upload_media on storage.objects for insert to authenticated
with check (bucket_id = 'portfolio-media' and public.cms_is_admin() and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists cms_admin_read_media on storage.objects;
create policy cms_admin_read_media on storage.objects for select to authenticated
using (bucket_id = 'portfolio-media' and public.cms_is_admin());
commit;

-- After manually creating your administrator in Supabase Authentication:
-- insert into public.cms_admins(user_id) values ('YOUR_AUTH_USER_UUID');
-- Disable public signups in Authentication settings. There is no signup UI.
