/**
 * Typed access to Expo public env (`EXPO_PUBLIC_*` inlined at build time).
 * Safe to ship: anon key is public by design; never add service-role keys here.
 */
function envFlag(value: string | undefined): boolean {
  const v = value?.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes';
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
/** Supabase Storage bucket for subscription payment receipts (private bucket + signed URLs typical). */
const supabaseReceiptBucket = process.env.EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET?.trim() ?? '';
/** Supabase Storage bucket for vehicle photos (public bucket + getPublicUrl in app). */
const supabaseVehicleBucket = process.env.EXPO_PUBLIC_SUPABASE_VEHICLE_BUCKET?.trim() ?? '';

/** When true, login skips SMS OTP and uses `signInDummy` (anonymous or optional test email/password). */
const useDummyAuth = envFlag(process.env.EXPO_PUBLIC_USE_DUMMY_AUTH);
const dummyAuthEmail = process.env.EXPO_PUBLIC_DUMMY_AUTH_EMAIL?.trim() ?? '';
const dummyAuthPassword = process.env.EXPO_PUBLIC_DUMMY_AUTH_PASSWORD?.trim() ?? '';
/** When set to exactly 6 digits and `__DEV__` is true, SMS is skipped and this code completes sign-in. */
const devFixedOtpCode = process.env.EXPO_PUBLIC_DEV_FIXED_OTP_CODE?.trim() ?? '';

export const env = {
  EXPO_PUBLIC_SUPABASE_URL: supabaseUrl,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
  EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET: supabaseReceiptBucket,
  EXPO_PUBLIC_SUPABASE_VEHICLE_BUCKET: supabaseVehicleBucket,
  useDummyAuth,
  dummyAuthEmail,
  dummyAuthPassword,
  devFixedOtpCode,
} as const;

export type PublicEnv = typeof env;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/** Dev-only: fixed OTP bypass (never active in production `__DEV__ === false`). */
export function isDevFixedOtpEnabled(): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__ && /^\d{6}$/.test(env.devFixedOtpCode);
}
