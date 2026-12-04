create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

create table if not exists public.portfolio_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('projects', 'experience', 'education', 'skills', 'certifications', 'publications', 'achievements')),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 180),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  unique (kind, slug)
);

create index if not exists portfolio_entries_public_order_idx
  on public.portfolio_entries (kind, status, sort_order, updated_at desc);
create index if not exists portfolio_entries_updated_idx
  on public.portfolio_entries (updated_at desc);

create or replace function public.set_portfolio_entry_timestamps()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.updated_at = now();
    if new.status = 'published' and new.published_at is null then
      new.published_at = now();
    end if;
    return new;
  end if;

  new.updated_at = now();
  if new.status = 'published' and old.status is distinct from 'published' then
    new.published_at = now();
  elsif new.status = 'draft' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists portfolio_entries_timestamps on public.portfolio_entries;
create trigger portfolio_entries_timestamps
  before insert or update on public.portfolio_entries
  for each row execute function public.set_portfolio_entry_timestamps();

alter table public.portfolio_entries enable row level security;
grant select on public.portfolio_entries to anon, authenticated;
grant insert, update, delete on public.portfolio_entries to authenticated;

drop policy if exists "Published portfolio entries are public" on public.portfolio_entries;
create policy "Published portfolio entries are public"
  on public.portfolio_entries for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Portfolio admins can manage entries" on public.portfolio_entries;
create policy "Portfolio admins can manage entries"
  on public.portfolio_entries for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create table if not exists public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  file_name text not null default 'Gashaw_Kidanu_CV.pdf',
  file_size bigint not null check (file_size between 1 and 10485760),
  is_active boolean not null default false,
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now()
);

create unique index if not exists cv_versions_one_active_idx
  on public.cv_versions (is_active) where is_active;
alter table public.cv_versions enable row level security;
grant select, insert, update, delete on public.cv_versions to authenticated;

drop policy if exists "Portfolio admins can manage CV metadata" on public.cv_versions;
create policy "Portfolio admins can manage CV metadata"
  on public.cv_versions for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

create or replace function public.publish_cv_version(
  p_storage_path text,
  p_file_size bigint,
  p_created_by uuid
)
returns public.cv_versions
language plpgsql
security definer
set search_path = public
as $$
declare
  new_version public.cv_versions;
begin
  if p_file_size < 1 or p_file_size > 10485760 then
    raise exception 'CV file size is outside the permitted range';
  end if;
  if split_part(p_storage_path, '/', 1) <> p_created_by::text then
    raise exception 'CV storage path does not match the admin user';
  end if;
  if not exists (select 1 from public.admin_users where user_id = p_created_by) then
    raise exception 'Only a portfolio admin can publish a CV';
  end if;

  update public.cv_versions set is_active = false where is_active;
  insert into public.cv_versions (storage_path, file_size, is_active, created_by)
  values (p_storage_path, p_file_size, true, p_created_by)
  returning * into new_version;
  return new_version;
end;
$$;

revoke all on function public.publish_cv_version(text, bigint, uuid) from public, anon, authenticated;
grant execute on function public.publish_cv_version(text, bigint, uuid) to service_role;

create table if not exists public.contact_rate_limits (
  key_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);
alter table public.contact_rate_limits enable row level security;
revoke all on public.contact_rate_limits from public, anon, authenticated;

create or replace function public.consume_contact_rate_limit(
  p_key_hash text,
  p_limit integer default 5,
  p_window_seconds integer default 3600
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  insert into public.contact_rate_limits (key_hash, window_started_at, request_count)
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
  set
    window_started_at = case
      when public.contact_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
      then now()
      else public.contact_rate_limits.window_started_at
    end,
    request_count = case
      when public.contact_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
      then 1
      else public.contact_rate_limits.request_count + 1
    end
  returning request_count into current_count;
  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_contact_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_contact_rate_limit(text, integer, integer) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-media', 'portfolio-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('portfolio-cv', 'portfolio-cv', false, 10485760, array['application/pdf']),
  ('portfolio-certificates', 'portfolio-certificates', true, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('portfolio-upload-staging', 'portfolio-upload-staging', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio media is publicly readable" on storage.objects;
create policy "Portfolio media is publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admins can upload portfolio media" on storage.objects;
drop policy if exists "Admins can update portfolio media" on storage.objects;
drop policy if exists "Admins can delete portfolio media" on storage.objects;
drop policy if exists "Published certificates are publicly readable" on storage.objects;
create policy "Published certificates are publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-certificates');

drop policy if exists "Admins can manage certificate files" on storage.objects;
drop policy if exists "Admins can manage staged uploads" on storage.objects;
create policy "Admins can manage staged uploads"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'portfolio-upload-staging'
    and public.is_portfolio_admin()
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'portfolio-upload-staging'
    and public.is_portfolio_admin()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins can access CV files" on storage.objects;
create policy "Admins can access CV files"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'portfolio-cv' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-cv' and public.is_portfolio_admin());

insert into public.portfolio_entries (kind, slug, title, payload, status, featured, sort_order)
values
  ('projects', 'globaleaks-rizeon', 'GlobaLeaks Rizeon', '{"category":"Privacy / secure reporting","shortDescription":"Work centered on GlobaLeaks, an open-source whistleblowing platform. The project connects with my interest in privacy-conscious systems and clear, secure reporting workflows.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":[],"contribution":"","outcomes":"","githubUrl":"https://github.com/Gashaw512/globaleaks-rizeon","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', true, 1),
  ('projects', 'liyugebeta', 'LiyuGebeta', '{"category":"Web / business software","shortDescription":"A public-facing web experience for a multi-industry ERP concept, exploring how business operations across sectors can connect through a shared digital platform.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":[],"contribution":"","outcomes":"","githubUrl":"https://github.com/Gashaw512/LiyuGebeta","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', true, 2),
  ('projects', 'key2key', 'Key2Key', '{"category":"Web / marketplace","shortDescription":"A web-based property and vehicle marketplace concept, focused on making listings and discovery more organized and accessible.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":[],"contribution":"","outcomes":"","githubUrl":"","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', false, 3),
  ('projects', 'liyu-pos', 'Liyu POS', '{"category":"Web / point of sale","shortDescription":"Point-of-sale and business operations software shaped around Ethiopian retail and hospitality needs, including inventory, shift reconciliation, reporting, and offline-friendly workflows.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":["Next.js","TypeScript","Supabase"],"contribution":"","outcomes":"","githubUrl":"https://github.com/Gashaw512/liyu-pos","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', true, 4),
  ('projects', 'efm-fir', 'EFM-FIR', '{"category":"Enterprise / fraud operations","shortDescription":"An incident management application focused on structured records, investigation workflows, reporting, and access control. It remains under development and is not presented as an approved production system.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":["FastAPI","React","PostgreSQL"],"contribution":"","outcomes":"","githubUrl":"https://github.com/Gashaw512/EFM-FIR","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', false, 5),
  ('projects', 'burp-frame', 'burp-frame', '{"category":"Python / Android security","shortDescription":"A command-line toolkit that brings recurring Android application assessment workflows together for authorized security testing.","overview":"","problem":"","solution":"","features":[],"architecture":"","technologies":["Python","Android tooling"],"contribution":"","outcomes":"","githubUrl":"https://github.com/Gashaw512/burp-frame","liveUrl":"","documentationUrl":"","imageUrl":"","screenshots":[]}', 'published', true, 6),
  ('skills', 'software-development', 'Software development', '{"category":"Software development","description":"Building applications and services.","skills":["Python","JavaScript","TypeScript","FastAPI","React","Next.js"]}', 'published', false, 1),
  ('skills', 'data-and-platforms', 'Data and platforms', '{"category":"Data and platforms","description":"Working with information and APIs.","skills":["PostgreSQL","Oracle","Supabase","REST APIs","Database design"]}', 'published', false, 2),
  ('skills', 'security-assessment', 'Security assessment', '{"category":"Security assessment","description":"Understanding application behavior.","skills":["Burp Suite","OWASP ZAP","Frida","MobSF","Nmap","Nessus","Wireshark"]}', 'published', false, 3),
  ('skills', 'systems-and-operations', 'Systems and operations', '{"category":"Systems and operations","description":"Working across environments.","skills":["Linux","Git","Docker","Automation","System administration"]}', 'published', false, 4)
on conflict (kind, slug) do nothing;
