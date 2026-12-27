alter table apple_workouts add column if not exists linked_session_id text;
alter table apple_workouts add column if not exists linked_slot text;

create index if not exists apple_workouts_linked_session
  on apple_workouts (linked_session_id);
