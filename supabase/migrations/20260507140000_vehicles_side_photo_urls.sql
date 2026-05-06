-- One public URL per side: front, rear, left, right (stored as JSON object).
alter table public.vehicles
  add column if not exists side_photo_urls jsonb not null default '{}'::jsonb;
