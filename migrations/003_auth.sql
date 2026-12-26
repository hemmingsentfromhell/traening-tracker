create table if not exists auth_state (
  id text primary key,
  totp_secret text,
  totp_enabled boolean not null default false,
  pending_totp_secret text,
  session_secret text,
  updated_at timestamptz not null default now()
);

insert into auth_state (id)
values ('app')
on conflict (id) do nothing;
