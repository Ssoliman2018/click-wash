-- UI stores human-readable slot label (e.g. "11:00 PM – 4:00 AM") alongside scheduled_at.
alter table public.service_requests
  add column if not exists time_slot_label text;
