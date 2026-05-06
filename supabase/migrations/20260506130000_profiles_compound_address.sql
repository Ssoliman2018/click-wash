-- Residential compound + address from onboarding / create account flow
alter table public.profiles
  add column if not exists compound text;

alter table public.profiles
  add column if not exists address_line text;
