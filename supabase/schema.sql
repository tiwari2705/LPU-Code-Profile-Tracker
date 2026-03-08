-- Supabase schema for LPU Student Coding Profile & TPC Analytics Platform

create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  registration_number text unique not null,
  course text not null,
  section text not null,
  batch_year integer not null,
  university text not null default 'Lovely Professional University',
  full_name text not null,
  bio text,
  profile_photo_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists student_profiles_course_section_idx
  on public.student_profiles (course, batch_year, section);

create table if not exists public.coding_profiles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  platform text not null check (platform in ('leetcode','codechef','codeforces','hackerrank','gfg','codestudio','interviewbit','atcoder')),
  handle text not null,
  profile_url text,
  is_verified boolean not null default false,
  verification_code text,
  verification_expires_at timestamptz,
  verified_at timestamptz,
  last_verification_check_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, platform)
);

create index if not exists coding_profiles_platform_handle_idx
  on public.coding_profiles (platform, handle);

create table if not exists public.coding_stats (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  platform text not null check (platform in ('leetcode','codechef','codeforces','hackerrank','gfg','codestudio','interviewbit','atcoder')),
  total_solved integer not null default 0,
  easy_solved integer not null default 0,
  medium_solved integer not null default 0,
  hard_solved integer not null default 0,
  rating integer,
  active_days integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_activity_at timestamptz,
  last_synced_at timestamptz,
  topic_breakdown jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, platform)
);

create index if not exists coding_stats_student_idx on public.coding_stats (student_id);

create table if not exists public.leaderboard_cache (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  scope_type text not null check (scope_type in ('overall','course','section')),
  scope_value text,
  placement_score integer not null,
  total_solved integer not null,
  recent_activity_at timestamptz,
  rank integer not null,
  generated_at timestamptz not null default now()
);

create index if not exists leaderboard_cache_scope_rank_idx
  on public.leaderboard_cache (scope_type, scope_value, rank);

create table if not exists public.verification_logs (
  id uuid primary key default gen_random_uuid(),
  coding_profile_id uuid not null references public.coding_profiles(id) on delete cascade,
  attempted_at timestamptz not null default now(),
  status text not null check (status in ('pending','success','failed','expired')),
  platform_profile_snapshot jsonb,
  error_message text,
  matcher_notes text
);

create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.student_profiles(id) on delete cascade,
  platform text not null check (platform in ('leetcode','codechef','codeforces','hackerrank','gfg')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null check (status in ('success','failed')),
  error_message text
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'tpc_admin',
  created_at timestamptz not null default now()
);

-- View exposing only public-safe fields for student profiles
create or replace view public.public_student_profiles as
select
  id,
  username,
  full_name,
  course,
  section,
  batch_year,
  university,
  bio,
  profile_photo_url,
  is_public,
  created_at
from public.student_profiles
where is_public = true;

-- Example function to compute student aggregates (simplified)
create or replace function public.compute_student_aggregates()
returns table (
  student_id uuid,
  total_solved integer,
  medium_solved integer,
  hard_solved integer,
  current_streak integer,
  last_activity_at timestamptz
) language sql security definer as $$
  select
    s.id as student_id,
    coalesce(sum(cs.total_solved), 0) as total_solved,
    coalesce(sum(cs.medium_solved), 0) as medium_solved,
    coalesce(sum(cs.hard_solved), 0) as hard_solved,
    coalesce(max(cs.current_streak), 0) as current_streak,
    max(cs.last_activity_at) as last_activity_at
  from public.student_profiles s
  left join public.coding_stats cs on cs.student_id = s.id
  group by s.id;
$$;

-- RLS policies
alter table public.student_profiles enable row level security;
alter table public.coding_profiles enable row level security;
alter table public.coding_stats enable row level security;
alter table public.leaderboard_cache enable row level security;
alter table public.verification_logs enable row level security;
alter table public.sync_logs enable row level security;
alter table public.admin_users enable row level security;

-- Students can read/write their own profile
create policy student_profiles_own_rw
  on public.student_profiles
  for all
  using (id = auth.uid())
  with check (id = auth.uid());

-- Admins can read all profiles
create policy student_profiles_admin_read
  on public.student_profiles
  for select
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = auth.uid()
    )
  );

-- Public can read public profiles (only where is_public = true)
create policy student_profiles_public_read
  on public.student_profiles
  for select
  using (is_public = true);

-- Trigger to create student_profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.student_profiles (id, username, full_name, registration_number, course, section, batch_year)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', 'Student'),
    coalesce(new.raw_user_meta_data->>'registration_number', 'Pending-' || floor(random()*1000000)::text),
    coalesce(new.raw_user_meta_data->>'course', 'General'),
    coalesce(new.raw_user_meta_data->>'section', 'NA'),
    coalesce((new.raw_user_meta_data->>'batch_year')::integer, extract(year from now())::integer)
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
