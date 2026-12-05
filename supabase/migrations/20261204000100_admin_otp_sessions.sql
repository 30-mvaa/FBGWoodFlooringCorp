-- Private server-side tables for the FBG owner OTP login.
-- No anon/authenticated policies are created; Edge Functions use the server admin client.

create table if not exists public.admin_otp_challenges (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts >= 0),
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists admin_otp_challenges_email_created_at_idx
  on public.admin_otp_challenges (email, created_at desc);

create table if not exists public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_expires_at_idx
  on public.admin_sessions (expires_at);

alter table public.admin_otp_challenges enable row level security;
alter table public.admin_sessions enable row level security;

revoke all on table public.admin_otp_challenges from anon, authenticated;
revoke all on table public.admin_sessions from anon, authenticated;
grant all on table public.admin_otp_challenges to service_role;
grant all on table public.admin_sessions to service_role;
