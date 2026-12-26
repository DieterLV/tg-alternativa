create extension if not exists pgcrypto;

create type app_role as enum ('user', 'owner', 'superadmin');
create type space_status as enum ('active', 'suspended');
create type content_type as enum ('video', 'image', 'pdf', 'text');
create type membership_status as enum ('pending', 'active', 'rejected', 'revoked');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role app_role not null default 'user',
  created_at timestamptz not null default now()
);

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  slug text not null unique,
  name text not null,
  description text not null default '',
  logo_path text,
  color text not null default '#1f5138',
  payment_qr_path text,
  status space_status not null default 'active',
  created_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  title text not null,
  summary text not null default '',
  type content_type not null,
  cover_path text,
  is_free boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.content_assets (
  content_id uuid primary key references public.contents(id) on delete cascade,
  body text,
  file_path text,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  duration_days integer check (duration_days is null or duration_days > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  status membership_status not null default 'pending',
  amount numeric(10,2) not null,
  receipt_path text,
  starts_at timestamptz,
  expires_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index contents_space_published_idx on public.contents(space_id, is_published);
create index collections_space_position_idx on public.collections(space_id, position);
create index plans_space_active_idx on public.plans(space_id, is_active);
create index memberships_user_status_idx on public.memberships(user_id, status);
create unique index memberships_one_pending_per_user_plan
  on public.memberships(user_id, plan_id) where status = 'pending';

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_superadmin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.profiles
  where id = auth.uid() and role = 'superadmin'
) $$;

create or replace function public.owns_space(target_space_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.spaces
  where id = target_space_id and owner_id = auth.uid()
) $$;

create or replace function public.has_access(target_content_id uuid)
returns boolean language sql stable security definer set search_path = ''
declare
  content_row public.contents%rowtype;
begin
  select * into content_row from public.contents where id = target_content_id;
  if not found or not content_row.is_published then return false; end;
  if exists (
    select 1 from public.spaces s
    where s.id = content_row.space_id and s.status = 'active'
      and (public.is_superadmin() or s.owner_id = auth.uid())
  ) then return true; end;
  if not exists (
    select 1 from public.spaces
    where id = content_row.space_id and status = 'active'
  ) then return false; end;
  if content_row.is_free then return true; end;
  if auth.uid() is null then return false; end;
  return exists (
    select 1
    from public.memberships m
    join public.plans p on p.id = m.plan_id
    where m.user_id = auth.uid()
      and m.space_id = content_row.space_id
      and m.status = 'active'
      and (m.expires_at is null or m.expires_at > now())
      and (p.collection_id is null or p.collection_id = content_row.collection_id)
  );
end;
$$;

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.collections enable row level security;
alter table public.contents enable row level security;
alter table public.content_assets enable row level security;
alter table public.plans enable row level security;
alter table public.memberships enable row level security;

create policy profiles_read_own_or_admin on public.profiles
  for select using (id = auth.uid() or public.is_superadmin());
create policy profiles_update_own_name on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy spaces_public_read on public.spaces for select using (status = 'active');
create policy spaces_owner_read on public.spaces for select using (public.owns_space(id) or public.is_superadmin());
create policy spaces_admin_insert on public.spaces for insert with check (public.is_superadmin());
create policy spaces_admin_update on public.spaces for update using (public.is_superadmin()) with check (public.is_superadmin());

create policy collections_public_read on public.collections
  for select using (exists (select 1 from public.spaces s where s.id = space_id and s.status = 'active'));
create policy collections_owner_write on public.collections
  for all using (public.owns_space(space_id) or public.is_superadmin()) with check (public.owns_space(space_id) or public.is_superadmin());

create policy contents_public_read on public.contents
  for select using (is_published and exists (select 1 from public.spaces s where s.id = space_id and s.status = 'active'));
create policy contents_owner_write on public.contents
  for all using (public.owns_space(space_id) or public.is_superadmin()) with check (public.owns_space(space_id) or public.is_superadmin());

create policy assets_access_read on public.content_assets
  for select using (public.has_access(content_id));
create policy assets_owner_write on public.content_assets
  for all using (exists (select 1 from public.contents c where c.id = content_id and (public.owns_space(c.space_id) or public.is_superadmin())))
  with check (exists (select 1 from public.contents c where c.id = content_id and (public.owns_space(c.space_id) or public.is_superadmin())));

create policy plans_public_read on public.plans
  for select using (is_active and exists (select 1 from public.spaces s where s.id = space_id and s.status = 'active'));
create policy plans_owner_write on public.plans
  for all using (public.owns_space(space_id) or public.is_superadmin()) with check (public.owns_space(space_id) or public.is_superadmin());

create policy memberships_own_read on public.memberships
  for select using (user_id = auth.uid() or public.owns_space(space_id) or public.is_superadmin());

create or replace function public.request_access(target_plan_id uuid, target_receipt_path text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  plan_row public.plans%rowtype;
  membership_id uuid;
begin
  if auth.uid() is null then raise exception 'authentication required'; end;
  select * into plan_row from public.plans where id = target_plan_id and is_active;
  if not found then raise exception 'plan not available'; end;
  insert into public.memberships(user_id, space_id, plan_id, status, amount, receipt_path)
  values (auth.uid(), plan_row.space_id, plan_row.id, 'pending', plan_row.price, target_receipt_path)
  returning id into membership_id;
  return membership_id;
end;
$$;

create or replace function public.review_request(target_membership_id uuid, target_status membership_status)
returns void language plpgsql security definer set search_path = ''
declare
  membership_row public.memberships%rowtype;
  plan_row public.plans%rowtype;
  next_start timestamptz;
  next_expiry timestamptz;
begin
  select * into membership_row from public.memberships where id = target_membership_id;
  if not found or not public.owns_space(membership_row.space_id) then raise exception 'not authorized'; end;
  if target_status not in ('active', 'rejected') then raise exception 'invalid status'; end;
  select * into plan_row from public.plans where id = membership_row.plan_id;
  if target_status = 'rejected' then
    update public.memberships set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now()
    where id = target_membership_id;
    return;
  end;
  select coalesce(max(expires_at), now()) into next_start
  from public.memberships
  where user_id = membership_row.user_id and space_id = membership_row.space_id
    and status = 'active';
  if plan_row.duration_days is null then
    next_expiry := null;
  else
    next_expiry := greatest(next_start, now()) + (plan_row.duration_days || ' days')::interval;
  end;
  update public.memberships
  set status = 'active', starts_at = now(), expires_at = next_expiry,
      amount = plan_row.price, reviewed_by = auth.uid(), reviewed_at = now()
  where id = target_membership_id;
end;
$$;

create or replace function public.revoke_membership(target_membership_id uuid)
returns void language plpgsql security definer set search_path = ''
declare membership_row public.memberships%rowtype;
begin
  select * into membership_row from public.memberships where id = target_membership_id;
  if not found or not public.owns_space(membership_row.space_id) then raise exception 'not authorized'; end;
  update public.memberships
  set status = 'revoked', reviewed_by = auth.uid(), reviewed_at = now()
  where id = target_membership_id;
end;
$$;

grant execute on function public.request_access(uuid, text) to authenticated;
grant execute on function public.review_request(uuid, membership_status) to authenticated;
grant execute on function public.revoke_membership(uuid) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 52428800, array['image/jpeg','image/png','image/webp']),
  ('content', 'content', false, 52428800, array['video/mp4','video/webm','image/jpeg','image/png','application/pdf','text/plain']),
  ('receipts', 'receipts', false, 52428800, array['image/jpeg','image/png','application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
allowed_mime_types = excluded.allowed_mime_types;

create policy covers_public_read on storage.objects for select using (bucket_id = 'covers');
create policy covers_owner_write on storage.objects
  for insert with check (bucket_id = 'covers' and auth.uid() is not null);

create policy content_access_read on storage.objects
  for select using (
    bucket_id = 'content'
    and exists (
      select 1
      from public.content_assets a
      join public.contents c on c.id = a.content_id
      where a.file_path = storage.objects.name
        and public.has_access(c.id)
    )
  );
create policy content_owner_write on storage.objects
  for insert with check (
    bucket_id = 'content'
    and auth.uid() is not null
  );

create policy receipts_own_owner_admin_read on storage.objects
  for select using (
    bucket_id = 'receipts'
    and exists (
      select 1
      from public.memberships m
      where m.receipt_path = storage.objects.name
        and (
          m.user_id = auth.uid()
          or public.owns_space(m.space_id)
          or public.is_superadmin()
        )
    )
  );
create policy receipts_authenticated_insert on storage.objects
  for insert with check (bucket_id = 'receipts' and auth.uid() is not null);
