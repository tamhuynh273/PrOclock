alter table public.goals
  add column if not exists gender text check (gender in ('male', 'female', 'non_binary'));
