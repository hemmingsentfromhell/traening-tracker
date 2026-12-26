create table if not exists profiles (
  owner_key text primary key,
  height_cm numeric not null default 195,
  weekly_goal integer not null default 3,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists workout_sessions (
  id text primary key,
  owner_key text not null,
  day_id integer not null,
  status text not null,
  progress jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  local_date date not null,
  iso_year integer not null,
  iso_week integer not null
);

create index if not exists workout_sessions_owner_week
  on workout_sessions (owner_key, iso_year, iso_week);

create index if not exists workout_sessions_owner_status
  on workout_sessions (owner_key, status);

create unique index if not exists workout_sessions_one_active
  on workout_sessions (owner_key)
  where status = 'in_progress';

create table if not exists body_logs (
  id text primary key,
  owner_key text not null,
  logged_on date not null,
  weight_kg numeric not null,
  muscle_mass_kg numeric,
  body_fat_pct numeric,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists body_logs_owner_date
  on body_logs (owner_key, logged_on);
