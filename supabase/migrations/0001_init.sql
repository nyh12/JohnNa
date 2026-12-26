-- VIP concierge site: content, inquiries, administrators.
-- Run once in the Supabase SQL editor, or with `supabase db push`.

create table public.settings (
  id   text primary key check (id = 'site'),
  data jsonb not null
);

create table public.services (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort        integer not null default 100,
  published   boolean not null default true,
  image       text not null,
  name        text not null,
  title       jsonb not null,
  summary     jsonb not null,
  description jsonb not null,
  features    jsonb not null,
  notice      jsonb not null
);

create table public.notices (
  id        text primary key,
  date      date not null,
  pinned    boolean not null default false,
  published boolean not null default true,
  title     jsonb not null,
  body      jsonb not null
);

create table public.reviews (
  id        text primary key,
  nickname  text not null,
  rating    integer not null check (rating between 1 and 5),
  body      text not null,
  date      date not null,
  published boolean not null default false
);

create table public.gallery (
  id        text primary key,
  sort      integer not null default 100,
  published boolean not null default true,
  category  text not null,
  image     text not null,
  alt       jsonb not null
);

-- Personal data. Visitors never read or write this table directly:
-- the server files inquiries with the service role key after validating them.
create table public.inquiries (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  locale      text not null check (locale in ('ko', 'en')),
  name        text not null,
  nationality text not null,
  phone       text not null default '',
  kakao       text not null default '',
  telegram    text not null default '',
  email       text not null default '',
  service     text not null,
  arrival     date,
  departure   date,
  guests      integer check (guests between 1 and 200),
  message     text not null,
  consent_at  timestamptz not null,
  status      text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  memo        text not null default ''
);
create index inquiries_created_at on public.inquiries (created_at desc);

-- Accounts allowed into /admin. Add rows only from the SQL editor.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.settings  enable row level security;
alter table public.services  enable row level security;
alter table public.notices   enable row level security;
alter table public.reviews   enable row level security;
alter table public.gallery   enable row level security;
alter table public.inquiries enable row level security;
alter table public.admins    enable row level security; -- no policy: closed to every API role

-- Table privileges are stated here instead of relying on project defaults.
revoke all on public.settings, public.services, public.notices, public.reviews, public.gallery, public.inquiries, public.admins from anon, authenticated;
grant select on public.settings, public.services, public.notices, public.reviews, public.gallery to anon;
grant select, insert, update, delete on public.settings, public.services, public.notices, public.reviews, public.gallery, public.inquiries to authenticated;
grant select, insert, update, delete on public.inquiries to service_role;

create policy "visitors read settings"  on public.settings for select to anon, authenticated using (true);
create policy "visitors read services"  on public.services for select to anon, authenticated using (published);
create policy "visitors read notices"   on public.notices  for select to anon, authenticated using (published);
create policy "visitors read reviews"   on public.reviews  for select to anon, authenticated using (published);
create policy "visitors read gallery"   on public.gallery  for select to anon, authenticated using (published);

create policy "admins manage settings"  on public.settings  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage services"  on public.services  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage notices"   on public.notices   for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage reviews"   on public.reviews   for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage gallery"   on public.gallery   for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage inquiries" on public.inquiries for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Uploaded images: public to view, administrators only to change.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;
create policy "admins upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
