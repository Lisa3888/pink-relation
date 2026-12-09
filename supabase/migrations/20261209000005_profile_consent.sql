-- Consent given during onboarding (privacy policy, storage of personal notes,
-- note that the app is coaching and not therapy).
alter table public.profiles
  add column consented_at timestamptz,
  add column consent_version text;
