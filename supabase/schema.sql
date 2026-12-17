-- EVERSION initial schema
-- Run this in Supabase SQL Editor. Review before applying to a live project.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Anggota EVERSION',
  quote text not null default '',
  bio text not null default '',
  avatar_path text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_active boolean not null default true,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  storage_path text not null,
  bucket_id text not null check (bucket_id in ('eversion-public', 'eversion-private')),
  visibility text not null default 'members' check (visibility in ('public', 'members')),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists media_assets_visibility_idx on public.media_assets(visibility);

-- Helper functions use SECURITY DEFINER to avoid recursive RLS lookups.
create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_active = true
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and is_active = true
  );
$$;

revoke all on function public.is_active_member() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_active_member() to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.media_assets enable row level security;

drop policy if exists "profiles readable by permitted viewers" on public.profiles;
create policy "profiles readable by permitted viewers"
on public.profiles for select
using (
  id = (select auth.uid())
  or is_public = true
  or (select public.is_active_member())
);

drop policy if exists "members update own profile" on public.profiles;
create policy "members update own profile"
on public.profiles for update
to authenticated
using (id = (select auth.uid()) and is_active = true)
with check (id = (select auth.uid()) and is_active = true);

drop policy if exists "admins manage profiles" on public.profiles;
create policy "admins manage profiles"
on public.profiles for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Column-level grants prevent users from changing role, is_active, or is_public
-- through ordinary profile updates. Privileged role changes belong in a
-- server-validated admin operation, not a browser-side update.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, quote, bio, avatar_path) on public.profiles to authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.media_assets to anon, authenticated;
grant insert, update, delete on public.media_assets to authenticated;

drop policy if exists "public media metadata" on public.media_assets;
create policy "public media metadata"
on public.media_assets for select
using (visibility = 'public' and bucket_id = 'eversion-public');

drop policy if exists "member media metadata" on public.media_assets;
create policy "member media metadata"
on public.media_assets for select
to authenticated
using ((select public.is_active_member()));

drop policy if exists "admins manage media metadata" on public.media_assets;
create policy "admins manage media metadata"
on public.media_assets for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Separate buckets prevent accidental exposure of internal media.
insert into storage.buckets (id, name, public)
values
  ('eversion-public', 'eversion-public', true),
  ('eversion-private', 'eversion-private', false),
  ('eversion-avatars', 'eversion-avatars', false)
on conflict (id) do nothing;

-- Public assets are intentionally public. Do not place internal photos/videos here.
drop policy if exists "public bucket read" on storage.objects;
create policy "public bucket read"
on storage.objects for select
using (bucket_id = 'eversion-public');

-- Signed-in members may read the private bucket only while their membership is active.
drop policy if exists "active members read private bucket" on storage.objects;
create policy "active members read private bucket"
on storage.objects for select
to authenticated
using (
  bucket_id = 'eversion-private'
  and (select public.is_active_member())
);

-- A member can upload/update only their own avatar under <auth.uid>/...
drop policy if exists "members read avatars" on storage.objects;
create policy "members read avatars"
on storage.objects for select
to authenticated
using (
  bucket_id = 'eversion-avatars'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select public.is_active_member())
  )
);

drop policy if exists "members upload own avatar" on storage.objects;
create policy "members upload own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'eversion-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.is_active_member())
);

drop policy if exists "members update own avatar" on storage.objects;
create policy "members update own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'eversion-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'eversion-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Only admins may upload/delete internal media.
drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media"
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('eversion-private', 'eversion-public')
  and (select public.is_admin())
);

drop policy if exists "admins update media" on storage.objects;
create policy "admins update media"
on storage.objects for update
to authenticated
using (
  bucket_id in ('eversion-private', 'eversion-public')
  and (select public.is_admin())
)
with check (
  bucket_id in ('eversion-private', 'eversion-public')
  and (select public.is_admin())
);

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media"
on storage.objects for delete
to authenticated
using (
  bucket_id in ('eversion-private', 'eversion-public')
  and (select public.is_admin())
);

-- Create a profile row automatically for each newly registered auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'Anggota EVERSION')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();