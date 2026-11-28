-- Phase 1: user profiles and role foundation.
-- Roles are server-controlled. Users may edit only their own full_name;
-- role changes go exclusively through public.set_user_role (admins only).

begin;

create type public.app_role as enum ('citizen', 'authority', 'worker', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) between 1 and 120),
  role public.app_role not null default 'citizen',
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Column-level grants: clients can read rows RLS allows, and update only full_name.
-- No INSERT/DELETE for clients: rows are created by the auth trigger and removed by cascade.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Security definer avoids RLS recursion when policies on profiles query profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.is_anonymous = false
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = auth.uid());

create policy "profiles_select_admin" on public.profiles
  for select to authenticated
  using (public.is_admin());

create policy "profiles_update_own_name" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Defence in depth: even if a grant is widened later, client roles cannot change role/is_anonymous/id.
create or replace function public.profiles_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.role is distinct from old.role then
      raise exception 'Role changes are not permitted' using errcode = '42501';
    end if;
    if new.is_anonymous is distinct from old.is_anonymous or new.id is distinct from old.id then
      raise exception 'Protected profile fields cannot be changed' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

-- Every new auth user (permanent or anonymous) gets a Citizen profile.
-- full_name comes from signup metadata as display text only; role is never read from metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  name_input text := nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120), '');
begin
  insert into public.profiles (id, full_name, role, is_anonymous)
  values (new.id, name_input, 'citizen', coalesce(new.is_anonymous, false))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep is_anonymous in sync if Supabase converts an anonymous user to a permanent one.
create or replace function public.handle_user_anonymity_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set is_anonymous = coalesce(new.is_anonymous, false)
  where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_anonymity_changed
  after update of is_anonymous on auth.users
  for each row
  when (old.is_anonymous is distinct from new.is_anonymous)
  execute function public.handle_user_anonymity_change();

-- The only path for changing roles. Admins cannot change their own role (prevents lock-out),
-- and anonymous users can never be promoted.
create or replace function public.set_user_role(target_user uuid, new_role public.app_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_is_anonymous boolean;
begin
  if not public.is_admin() then
    raise exception 'Only administrators can change roles' using errcode = '42501';
  end if;
  if target_user = auth.uid() then
    raise exception 'Administrators cannot change their own role' using errcode = '42501';
  end if;

  select is_anonymous into target_is_anonymous from public.profiles where id = target_user;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if target_is_anonymous and new_role <> 'citizen' then
    raise exception 'Guest accounts cannot be assigned elevated roles' using errcode = '42501';
  end if;

  update public.profiles set role = new_role where id = target_user;
end;
$$;

revoke all on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;

-- Trigger functions must not be callable directly.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_user_anonymity_change() from public, anon, authenticated;
revoke all on function public.profiles_guard() from public, anon, authenticated;

commit;
