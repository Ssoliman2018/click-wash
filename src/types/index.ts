/**
 * Shared domain types — shape mirrors typical Supabase `public.*` tables (snake_case, ISO timestamps).
 */

/** UUID primary keys from Postgres / Supabase */
export type ID = string;

/** Wash job lifecycle (align `service_requests.status` CHECK or enum in Supabase). */
export type RequestStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

/** Subscription row state (Stripe-style lifecycle). */
export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'paused';

/** One-off payment row state. */
export type SubscriptionPaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';

export type Profile = {
  id: ID;
  user_id: ID;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  /** Selected residential compound (onboarding). */
  compound: string | null;
  /** Villa / apt / unit line (onboarding). */
  address_line: string | null;
  created_at: string;
  updated_at: string;
};

/** Four exterior angles for garage / ops review. */
export type VehicleSide = 'front' | 'rear' | 'left' | 'right';

/** Public storage URLs keyed by side (subset allowed until all four are set). */
export type VehicleSidePhotoUrls = Partial<Record<VehicleSide, string>>;

export type Vehicle = {
  id: ID;
  user_id: ID;
  label: string | null;
  plate_number: string | null;
  make: string | null;
  model: string | null;
  color: string | null;
  /** Optional UI swatch when `color` is a marketing name (list row dot). */
  color_hex?: string | null;
  year: number | null;
  is_default: boolean;
  /** Primary list image; often same as front side after upload. */
  thumbnail_url?: string | null;
  /** Public URLs per side from `vehicle-uploads` bucket. */
  side_photo_urls?: VehicleSidePhotoUrls | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: ID;
  user_id: ID;
  plan_id: ID | null;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SubscriptionPayment = {
  id: ID;
  subscription_id: ID;
  amount_cents: number;
  currency: string;
  status: SubscriptionPaymentStatus;
  provider: string | null;
  provider_payment_id: string | null;
  paid_at: string | null;
  /** Populated by `uploadPaymentReceipt` until file storage is added. */
  receipt_metadata?: Record<string, unknown> | null;
  created_at: string;
};

export type ServiceRequest = {
  id: ID;
  user_id: ID;
  vehicle_id: ID;
  status: RequestStatus;
  scheduled_at: string | null;
  completed_at: string | null;
  /** Shown in UI with scheduled date (e.g. time window label). */
  time_slot_label: string | null;
  notes: string | null;
  service_address: string | null;
  service_latitude: number | null;
  service_longitude: number | null;
  created_at: string;
  updated_at: string;
};

export type ExtraService = {
  id: ID;
  service_request_id: ID;
  code: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
  created_at: string;
};
