-- Click Wash initial schema — aligns with src/types/index.ts and service layer table names.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Subscription plans (catalog)
-- ---------------------------------------------------------------------------
create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price_cents integer not null,
  currency text not null default 'EGP',
  wash_frequency_label text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscription_plans_set_updated_at
before update on public.subscription_plans
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Vehicles
-- ---------------------------------------------------------------------------
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  plate_number text,
  make text,
  model text,
  color text,
  color_hex text,
  year integer,
  is_default boolean not null default false,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index vehicles_user_id_idx on public.vehicles (user_id);

create trigger vehicles_set_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Subscriptions
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id uuid references public.subscription_plans (id) on delete set null,
  status text not null
    check (status in ('trialing', 'active', 'past_due', 'canceled', 'paused')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_id_idx on public.subscriptions (user_id);

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Subscription payments
-- ---------------------------------------------------------------------------
create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions (id) on delete cascade,
  amount_cents integer not null,
  currency text not null default 'EGP',
  status text not null
    check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  provider text,
  provider_payment_id text,
  paid_at timestamptz,
  receipt_metadata jsonb,
  created_at timestamptz not null default now()
);

create index subscription_payments_subscription_id_idx
  on public.subscription_payments (subscription_id);

-- ---------------------------------------------------------------------------
-- Service requests (wash jobs)
-- ---------------------------------------------------------------------------
create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  scheduled_at timestamptz,
  completed_at timestamptz,
  notes text,
  service_address text,
  service_latitude double precision,
  service_longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index service_requests_user_id_idx on public.service_requests (user_id);
create index service_requests_vehicle_id_idx on public.service_requests (vehicle_id);

create trigger service_requests_set_updated_at
before update on public.service_requests
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Extra services (line items per request)
-- ---------------------------------------------------------------------------
create table public.extra_services (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null references public.service_requests (id) on delete cascade,
  code text not null,
  name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents integer not null default 0,
  created_at timestamptz not null default now()
);

create index extra_services_request_id_idx on public.extra_services (service_request_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_payments enable row level security;
alter table public.service_requests enable row level security;
alter table public.extra_services enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = user_id);

create policy "subscription_plans_select_authenticated"
  on public.subscription_plans for select to authenticated using (true);

create policy "vehicles_select_own" on public.vehicles for select using (auth.uid() = user_id);
create policy "vehicles_insert_own" on public.vehicles for insert with check (auth.uid() = user_id);
create policy "vehicles_update_own" on public.vehicles for update using (auth.uid() = user_id);
create policy "vehicles_delete_own" on public.vehicles for delete using (auth.uid() = user_id);

create policy "subscriptions_select_own" on public.subscriptions for select using (auth.uid() = user_id);
create policy "subscriptions_insert_own" on public.subscriptions for insert with check (auth.uid() = user_id);
create policy "subscriptions_update_own" on public.subscriptions for update using (auth.uid() = user_id);

create policy "subscription_payments_select_own"
  on public.subscription_payments for select
  using (
    exists (
      select 1 from public.subscriptions s
      where s.id = subscription_id and s.user_id = auth.uid()
    )
  );
create policy "subscription_payments_insert_own"
  on public.subscription_payments for insert
  with check (
    exists (
      select 1 from public.subscriptions s
      where s.id = subscription_id and s.user_id = auth.uid()
    )
  );
create policy "subscription_payments_update_own"
  on public.subscription_payments for update
  using (
    exists (
      select 1 from public.subscriptions s
      where s.id = subscription_id and s.user_id = auth.uid()
    )
  );

create policy "service_requests_select_own" on public.service_requests for select using (auth.uid() = user_id);
create policy "service_requests_insert_own" on public.service_requests for insert with check (auth.uid() = user_id);
create policy "service_requests_update_own" on public.service_requests for update using (auth.uid() = user_id);

create policy "extra_services_select_own"
  on public.extra_services for select
  using (
    exists (
      select 1 from public.service_requests r
      where r.id = service_request_id and r.user_id = auth.uid()
    )
  );
create policy "extra_services_insert_own"
  on public.extra_services for insert
  with check (
    exists (
      select 1 from public.service_requests r
      where r.id = service_request_id and r.user_id = auth.uid()
    )
  );
create policy "extra_services_update_own"
  on public.extra_services for update
  using (
    exists (
      select 1 from public.service_requests r
      where r.id = service_request_id and r.user_id = auth.uid()
    )
  );
create policy "extra_services_delete_own"
  on public.extra_services for delete
  using (
    exists (
      select 1 from public.service_requests r
      where r.id = service_request_id and r.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Auto-create profile on signup (optional; disable in Dashboard if you prefer manual inserts)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, phone, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.phone,
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Storage: private bucket for payment receipts (matches receipt-storage paths)
-- Set EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET=receipt-uploads in the app .env
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('receipt-uploads', 'receipt-uploads', false)
on conflict (id) do nothing;

create policy "receipt_uploads_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'receipt-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "receipt_uploads_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'receipt-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "receipt_uploads_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'receipt-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "receipt_uploads_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'receipt-uploads'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
