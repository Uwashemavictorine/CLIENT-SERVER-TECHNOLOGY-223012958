-- Stadium Ticket Booking System - Supabase schema
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Profiles (role for each auth user)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('fan', 'gate_staff')),
  created_at timestamptz not null default now()
);

-- Auto-create profile on signup (reads role/full_name from user metadata)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case
      when new.raw_user_meta_data ->> 'role' = 'gate_staff' then 'gate_staff'
      else 'fan'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Main tables
create table if not exists public.matches (
  id bigserial primary key,
  title text not null,
  match_date timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.seats (
  id bigserial primary key,
  section text not null,
  row_no int not null check (row_no > 0),
  number int not null check (number > 0),
  created_at timestamptz not null default now(),
  constraint seats_section_row_number_unique unique (section, row_no, number)
);

create table if not exists public.tickets (
  id bigserial primary key,
  match_id bigint not null references public.matches(id) on delete cascade,
  seat_id bigint not null references public.seats(id) on delete restrict,
  fan_id uuid not null references public.profiles(id) on delete restrict,
  qr_code text not null unique default encode(gen_random_bytes(16), 'hex'),
  scanned_at timestamptz null,
  scanned_by uuid null references public.profiles(id),
  created_at timestamptz not null default now(),
  -- A seat is sold once per match (unique constraint on match and seat)
  constraint tickets_match_seat_unique unique (match_id, seat_id)
);

-- Helpful indexes
create index if not exists tickets_match_id_idx on public.tickets(match_id);
create index if not exists tickets_fan_id_idx on public.tickets(fan_id);
create index if not exists seats_section_idx on public.seats(section);

-- Sample data (10 rows per main table)
insert into public.matches (title, match_date) values
  ('Lions vs Eagles', '2026-07-01 18:00:00+00'),
  ('Lions vs Sharks', '2026-07-08 18:00:00+00'),
  ('Tigers vs Eagles', '2026-07-15 19:00:00+00'),
  ('Tigers vs Wolves', '2026-07-22 19:00:00+00'),
  ('Wolves vs Sharks', '2026-07-29 18:30:00+00'),
  ('Eagles vs Sharks', '2026-08-05 18:30:00+00'),
  ('Lions vs Tigers', '2026-08-12 20:00:00+00'),
  ('Wolves vs Eagles', '2026-08-19 20:00:00+00'),
  ('Sharks vs Tigers', '2026-08-26 18:00:00+00'),
  ('Lions vs Wolves', '2026-09-02 18:00:00+00')
on conflict do nothing;

insert into public.seats (section, row_no, number) values
  ('A', 1, 1),
  ('A', 1, 2),
  ('A', 1, 3),
  ('A', 2, 1),
  ('B', 1, 1),
  ('B', 1, 2),
  ('B', 2, 1),
  ('C', 1, 1),
  ('C', 1, 2),
  ('C', 2, 1)
on conflict (section, row_no, number) do nothing;

-- NOTE: Sample tickets require existing fan profiles (auth users).
-- After you sign up a fan user in the app, you can insert sample tickets like:
-- insert into public.tickets (match_id, seat_id, fan_id)
-- select m.id, s.id, '<FAN_USER_UUID>'
-- from public.matches m, public.seats s
-- where m.title = 'Lions vs Eagles' and s.section = 'A' and s.row_no = 1 and s.number = 1;

-- Optional: allow the Django server (using the DB connection) full access.
-- If you use Supabase client from frontend, enable RLS and add policies.
alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.seats enable row level security;
alter table public.tickets enable row level security;

-- Basic RLS policies for frontend reads (anon/authenticated) when using Supabase client.
-- The Django backend uses the Postgres connection (service role / DB owner) and bypasses RLS.
create policy "profiles are viewable by owner" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles insert by owner" on public.profiles
  for insert with check (auth.uid() = id);

create policy "matches readable by all" on public.matches
  for select using (true);

create policy "seats readable by all" on public.seats
  for select using (true);

create policy "tickets readable by owner or gate staff" on public.tickets
  for select using (
    fan_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'gate_staff')
  );
