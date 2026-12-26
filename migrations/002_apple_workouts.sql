create table if not exists apple_workouts (
  id text primary key,
  owner_key text not null,
  source text not null default 'apple_workout',
  workout_type text not null,
  duration_minutes numeric,
  calories numeric,
  started_at timestamptz not null,
  ended_at timestamptz,
  avg_heart_rate numeric,
  distance_km numeric,
  notes text,
  local_date date not null,
  iso_year integer not null,
  iso_week integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists apple_workouts_owner_dedupe
  on apple_workouts (owner_key, started_at, workout_type);

create index if not exists apple_workouts_owner_week
  on apple_workouts (owner_key, iso_year, iso_week);

create index if not exists apple_workouts_owner_started
  on apple_workouts (owner_key, started_at desc);

create table if not exists app_meta (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
