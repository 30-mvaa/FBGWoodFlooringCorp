-- Atomic OTP rate limiting and attempt counting.
-- Only the server-side service_role may execute these functions.

create or replace function public.create_admin_otp_challenge(
  p_email text,
  p_code_hash text,
  p_expires_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  request_count integer;
  challenge_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(lower(trim(p_email)), 0));

  select count(*)::integer
    into request_count
    from public.admin_otp_challenges
   where email = lower(trim(p_email))
     and created_at >= now() - interval '10 minutes';

  if request_count >= 3 then
    return null;
  end if;

  update public.admin_otp_challenges
     set consumed_at = now()
   where email = lower(trim(p_email))
     and consumed_at is null;

  insert into public.admin_otp_challenges (email, code_hash, expires_at)
  values (lower(trim(p_email)), p_code_hash, p_expires_at)
  returning id into challenge_id;

  return challenge_id;
end;
$$;

create or replace function public.increment_admin_otp_attempt(
  p_challenge_id uuid,
  p_max_attempts integer
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_attempts integer;
begin
  update public.admin_otp_challenges
     set attempts = attempts + 1
   where id = p_challenge_id
     and consumed_at is null
     and expires_at > now()
     and attempts < p_max_attempts
  returning attempts into new_attempts;

  return new_attempts;
end;
$$;

revoke all on function public.create_admin_otp_challenge(text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.increment_admin_otp_attempt(uuid, integer) from public, anon, authenticated;
grant execute on function public.create_admin_otp_challenge(text, text, timestamptz) to service_role;
grant execute on function public.increment_admin_otp_attempt(uuid, integer) to service_role;
