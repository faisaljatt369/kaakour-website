-- Leads from the website (visit requests first) and the staff who handle them.
-- Row Level Security is on for both tables. Visitors never touch a table directly: a visit request
-- goes through request_visit(), which checks every value again and limits repeats.

create type public.lead_type as enum ('inquiry', 'visit', 'brochure', 'interest');
create type public.lead_status as enum ('new', 'contacted', 'visit_booked', 'reserved', 'closed');
create type public.staff_role as enum ('admin', 'sales');

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null default 'sales',
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  type public.lead_type not null,
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{7,15}$'),
  email text check (email is null or (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  message text check (message is null or char_length(message) <= 1000),
  project text not null default 'oros',
  apartment text,
  preferred_date date,
  preferred_time time,
  language text not null default 'en' check (language in ('en', 'ar')),
  -- Page, referrer and campaign tags, so the dashboard can show where leads come from.
  source jsonb not null default '{}'::jsonb,
  status public.lead_status not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);

-- The repeat limit looks up recent requests by phone number.
create index leads_phone_created_at_idx on public.leads (phone, created_at desc);

-- Role checks for the policies. security definer so they can read staff without being blocked
-- by the staff table's own policies; search_path is empty so no other schema can be slipped in.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = auth.uid() and role = 'admin');
$$;

alter table public.staff enable row level security;
alter table public.leads enable row level security;

-- Visitors (the anon role) get no table rights at all; RLS is the second lock behind this.
revoke all on public.staff, public.leads from anon;

-- staff: everyone sees their own row, admins manage the team.
create policy "Staff read their own row; admins read all" on public.staff
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Admins add staff" on public.staff
  for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins change staff" on public.staff
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins remove staff" on public.staff
  for delete to authenticated
  using ((select public.is_admin()));

-- leads: staff read and update, admins delete, nobody inserts directly.
create policy "Staff read leads" on public.leads
  for select to authenticated
  using ((select public.is_staff()));

create policy "No direct inserts; requests come through request_visit" on public.leads
  for insert to anon, authenticated
  with check (false);

create policy "Staff update leads" on public.leads
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Admins delete leads" on public.leads
  for delete to authenticated
  using ((select public.is_admin()));

-- The one way in for a visit request. It repeats the website's checks, because anyone can call
-- it with the public key, and allows at most 3 requests per phone number per day.
create function public.request_visit(
  p_name text,
  p_phone text,
  p_email text,
  p_message text,
  p_date date,
  p_time time,
  p_language text,
  p_source jsonb
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Asia/Beirut')::date;
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s().-]', '', 'g');
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
  v_message text := nullif(btrim(coalesce(p_message, '')), '');
  v_id uuid;
begin
  if char_length(v_name) not between 2 and 80 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if v_phone !~ '^\+?[0-9]{7,15}$' then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if v_message is not null and char_length(v_message) > 1000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  -- From tomorrow, up to two weeks ahead, in Lebanese time.
  if p_date is null or p_date <= v_today or p_date > v_today + 14 then
    raise exception 'invalid_date' using errcode = '22023';
  end if;
  -- The exact slots live in the website settings; this only keeps times inside working hours.
  if p_time is null or p_time < time '07:00' or p_time > time '20:00' then
    raise exception 'invalid_time' using errcode = '22023';
  end if;
  if coalesce(p_language, '') not in ('en', 'ar') then
    raise exception 'invalid_language' using errcode = '22023';
  end if;
  if (
    select count(*) from public.leads
    where phone = v_phone and created_at > now() - interval '1 day'
  ) >= 3 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;

  insert into public.leads (type, name, phone, email, message, preferred_date, preferred_time, language, source)
  values (
    'visit', v_name, v_phone, v_email, v_message, p_date, p_time, p_language,
    -- A source larger than 2 KB is not a real page visit, so it is dropped.
    case when p_source is not null and pg_column_size(p_source) <= 2048 then p_source else '{}'::jsonb end
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.request_visit(text, text, text, text, date, time, text, jsonb) from public;
grant execute on function public.request_visit(text, text, text, text, date, time, text, jsonb) to anon, authenticated;
