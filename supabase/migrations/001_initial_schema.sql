-- PrOclock MVP Schema
-- Run in Supabase SQL Editor or via supabase db push

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  experience_level text check (experience_level in ('beginner','novice','intermediate','advanced','competitive')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  movement text not null,
  current_pr numeric not null,
  goal_pr numeric not null,
  duration_weeks integer not null,
  training_days_per_week integer not null default 4,
  experience_level text not null,
  unit text not null default 'lbs' check (unit in ('lbs','kg')),
  age integer,
  bodyweight numeric,
  injury_limitations text,
  probability numeric not null default 50,
  projected_pr numeric,
  status text not null default 'active' check (status in ('active','completed','paused')),
  start_date date default current_date,
  target_date date,
  created_at timestamptz default now()
);

alter table public.goals enable row level security;

create policy "Users can manage own goals" on public.goals
  for all using (auth.uid() = user_id);

-- Workouts
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  week_number integer not null,
  day_number integer not null,
  label text not null,
  phase text,
  scheduled_date date,
  status text not null default 'scheduled' check (status in ('scheduled','in_progress','completed','skipped')),
  readiness_score integer,
  completed_at timestamptz,
  notes text,
  mood text,
  fatigue integer,
  sleep_quality integer,
  energy_level integer,
  created_at timestamptz default now()
);

alter table public.workouts enable row level security;

create policy "Users can manage own workouts" on public.workouts
  for all using (
    exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid())
  );

-- Workout exercises
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  movement text not null,
  name text not null,
  sort_order integer not null default 0,
  target_rpe numeric,
  notes text
);

alter table public.workout_exercises enable row level security;

create policy "Users can manage own workout exercises" on public.workout_exercises
  for all using (
    exists (
      select 1 from public.workouts w
      join public.goals g on g.id = w.goal_id
      where w.id = workout_id and g.user_id = auth.uid()
    )
  );

-- Workout sets
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.workout_exercises(id) on delete cascade,
  set_number integer not null,
  target_weight numeric,
  target_reps integer,
  actual_weight numeric,
  actual_reps integer,
  target_rpe numeric,
  actual_rpe numeric,
  is_warmup boolean default false,
  completed boolean default false
);

alter table public.workout_sets enable row level security;

create policy "Users can manage own workout sets" on public.workout_sets
  for all using (
    exists (
      select 1 from public.workout_exercises e
      join public.workouts w on w.id = e.workout_id
      join public.goals g on g.id = w.goal_id
      where e.id = exercise_id and g.user_id = auth.uid()
    )
  );

-- Readiness entries
create table if not exists public.readiness_entries (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  sleep integer not null check (sleep between 1 and 10),
  energy integer not null check (energy between 1 and 10),
  soreness integer not null check (soreness between 1 and 10),
  stress integer not null check (stress between 1 and 10),
  motivation integer not null check (motivation between 1 and 10),
  score integer,
  created_at timestamptz default now()
);

alter table public.readiness_entries enable row level security;

create policy "Users can manage own readiness" on public.readiness_entries
  for all using (
    exists (
      select 1 from public.workouts w
      join public.goals g on g.id = w.goal_id
      where w.id = workout_id and g.user_id = auth.uid()
    )
  );

-- Probability history for trend charts
create table if not exists public.probability_snapshots (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  probability numeric not null,
  projected_pr numeric,
  recorded_at timestamptz default now()
);

alter table public.probability_snapshots enable row level security;

create policy "Users can manage own probability snapshots" on public.probability_snapshots
  for all using (
    exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid())
  );

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Indexes
create index if not exists idx_goals_user_id on public.goals(user_id);
create index if not exists idx_workouts_goal_id on public.workouts(goal_id);
create index if not exists idx_workouts_status on public.workouts(status);
create index if not exists idx_probability_goal_id on public.probability_snapshots(goal_id);
