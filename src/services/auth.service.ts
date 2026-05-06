import type { AuthError, Session } from '@supabase/supabase-js';

import { env, isDevFixedOtpEnabled } from '../lib/env';
import { stripEgyptTrunkAfterCountryCode } from '../lib/phone-eg';
import { supabase } from '../lib/supabase';
import { upsertOnboardingProfile } from './profiles.service';

export type AuthServiceError = {
  message: string;
  code?: string;
};

export type SendOtpResult =
  | { ok: true; phone: string }
  | { ok: false; error: AuthServiceError };

export type VerifyOtpResult = { ok: true } | { ok: false; error: AuthServiceError };

export type SignOutResult = { ok: true } | { ok: false; error: AuthServiceError };

export type GetCurrentSessionResult =
  | { ok: true; session: Session | null }
  | { ok: false; error: AuthServiceError };

export type DummySignInResult = { ok: true } | { ok: false; error: AuthServiceError };

export type SignUpResult =
  | { ok: true; needsEmailVerification: boolean }
  | { ok: false; error: AuthServiceError };

const CODE_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Invalid code or phone number. Try again.',
  invalid_grant: 'Invalid or expired code. Request a new code and try again.',
  otp_expired: 'This code has expired. Tap resend for a new code.',
  over_email_send_rate_limit: 'Too many attempts. Wait a moment and try again.',
  over_request_rate_limit: 'Too many requests. Please wait and try again.',
  sms_send_failed: 'Could not send SMS. Check the number and try again.',
  user_not_found: 'No account found for this number.',
};

function normalizePhone(raw: string): string {
  const trimmed = raw.trim().replace(/\s/g, '');
  let normalized: string;
  if (trimmed.startsWith('+')) {
    normalized = trimmed;
  } else {
    const digits = trimmed.replace(/\D/g, '');
    normalized = digits.length > 0 ? `+${digits}` : trimmed;
  }
  return stripEgyptTrunkAfterCountryCode(normalized);
}

function friendlyMessageFromSupabaseText(message: string): string | null {
  const m = message.toLowerCase();
  if (
    m.includes('63038') ||
    m.includes('5 daily messages') ||
    (m.includes('daily') && m.includes('messages') && m.includes('limit') && m.includes('exceeded'))
  ) {
    return 'Twilio daily SMS limit reached (often 5/day on trial). Wait until tomorrow, upgrade your Twilio account, or see https://www.twilio.com/docs/errors/63038';
  }
  if (
    m.includes('unsupported phone provider') ||
    (m.includes('phone provider') && m.includes('not supported'))
  ) {
    return 'We couldn’t send a text to this number. Enable Phone Auth and an SMS provider (e.g. Twilio) in Supabase → Authentication → Providers → Phone, with your country (+20) allowed.';
  }
  if (m.includes('sms') && m.includes('not enabled')) {
    return 'Phone sign-in is off in Supabase. Turn on the Phone provider under Authentication → Providers.';
  }
  if (m.includes('anonymous') && (m.includes('disabled') || m.includes('not allowed'))) {
    return 'Anonymous sign-in is off. In Supabase: Authentication → Providers → Anonymous, enable it. Or set EXPO_PUBLIC_DUMMY_AUTH_EMAIL and EXPO_PUBLIC_DUMMY_AUTH_PASSWORD for a test user.';
  }
  return null;
}

/** Map common Twilio / provider text from Supabase into short, actionable copy. */
function friendlySmsSendFailure(message: string): string | null {
  const m = message.toLowerCase();
  if (
    m.includes('unverified') ||
    m.includes('21608') ||
    (m.includes('trial') && (m.includes('verify') || m.includes('not'))) ||
    (m.includes('not a valid mobile number') && m.includes('trial'))
  ) {
    return 'Twilio trial can only text verified numbers. In Twilio Console → Phone Numbers → Verified Caller IDs, add this number—or upgrade the account.';
  }
  if (
    m.includes('21211') ||
    m.includes('60605') ||
    (m.includes('invalid') && (m.includes('phone') || m.includes('number') || m.includes('to')))
  ) {
    return 'The phone number looks invalid for SMS. Use full Egyptian mobile: 11 digits starting with 01 (e.g. 01012345678).';
  }
  if (m.includes('geo') || m.includes('permission') || m.includes('21408') || m.includes('not authorized')) {
    return 'Twilio is blocking this region or capability. Check Twilio geo permissions for Egypt (+20) and your Messaging Service / sender ID.';
  }
  if (m.includes('60203') || m.includes('60200') || m.includes('insufficient') || m.includes('balance')) {
    return 'Twilio account balance or billing issue. Check Twilio billing and that SMS is funded.';
  }
  return null;
}

function toAuthServiceError(error: AuthError | null): AuthServiceError {
  if (!error) {
    return { message: 'Something went wrong. Please try again.' };
  }

  const code = error.code ?? undefined;
  const mapped = code ? CODE_MESSAGES[code] : undefined;
  const base = error.message?.trim() || 'Request failed';

  const friendly = friendlyMessageFromSupabaseText(base);
  const smsHint = code === 'sms_send_failed' ? friendlySmsSendFailure(base) : null;

  let message: string;
  if (friendly) {
    message = friendly;
  } else if (smsHint) {
    message = smsHint;
  } else if (code === 'sms_send_failed') {
    const vague =
      /^error sending (confirmation )?sms\.?$/i.test(base) || base.length < 4;
    message = vague ? (mapped ?? base) : base.length > 220 ? `${base.slice(0, 217)}…` : base;
  } else if (mapped) {
    if (code === 'invalid_credentials' && isDevFixedOtpEnabled()) {
      message = `Invalid code. With dev fixed OTP enabled, enter exactly ${env.devFixedOtpCode}. (Real SMS was not sent.)`;
    } else {
      message = mapped;
    }
  } else {
    message = base.length > 120 ? `${base.slice(0, 117)}…` : base;
  }

  return { message, code };
}

type SessionBootstrapResult = { ok: true } | { ok: false; error: AuthServiceError };

/** Shared by dummy login and dev fixed-OTP verify: real Supabase session without SMS. */
async function establishDemoSupabaseSession(): Promise<SessionBootstrapResult> {
  if (env.dummyAuthEmail && env.dummyAuthPassword) {
    const { error } = await supabase.auth.signInWithPassword({
      email: env.dummyAuthEmail,
      password: env.dummyAuthPassword,
    });
    if (error) {
      if (error.code === 'invalid_credentials') {
        return {
          ok: false,
          error: {
            code: error.code,
            message:
              'Test account sign-in failed: wrong email/password in .env or that user is not registered in Supabase Auth. Fix EXPO_PUBLIC_DUMMY_AUTH_EMAIL / PASSWORD or create the user in the dashboard.',
          },
        };
      }
      return { ok: false, error: toAuthServiceError(error) };
    }
    return { ok: true };
  }

  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    return { ok: false, error: toAuthServiceError(error) };
  }
  return { ok: true };
}

/**
 * Dev/demo auth without SMS: uses email+password when both dummy env vars are set,
 * otherwise `signInAnonymously()` (enable Anonymous in the Supabase project).
 */
export async function signInDummy(): Promise<DummySignInResult> {
  return establishDemoSupabaseSession();
}

/**
 * Email + password sign-up. Saves onboarding fields to `profiles` when a session is returned
 * (turn off “Confirm email” in Supabase Auth for immediate access, or user must verify then sign in).
 */
export async function signUpWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  compound: string;
  addressLine: string;
}): Promise<SignUpResult> {
  const email = params.email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: params.password,
    options: {
      data: {
        full_name: params.fullName.trim(),
      },
    },
  });

  if (error) return { ok: false, error: toAuthServiceError(error) };

  const userId = data.user?.id;
  if (!userId) {
    return { ok: false, error: { message: 'Could not create account. Try again.' } };
  }

  if (!data.session) {
    return { ok: true, needsEmailVerification: true };
  }

  const prof = await upsertOnboardingProfile(userId, {
    full_name: params.fullName.trim(),
    phone: params.phone.trim(),
    compound: params.compound,
    address_line: params.addressLine.trim(),
  });

  if (!prof.ok) {
    return { ok: false, error: { message: prof.error.message, code: prof.error.code } };
  }

  return { ok: true, needsEmailVerification: false };
}

export async function sendOtp(phone: string): Promise<SendOtpResult> {
  const normalized = normalizePhone(phone);
  if (isDevFixedOtpEnabled()) {
    if (__DEV__) {
      console.warn('[auth] sendOtp skipped (EXPO_PUBLIC_DEV_FIXED_OTP_CODE is set in dev)');
    }
    return { ok: true, phone: normalized };
  }

  const { error } = await supabase.auth.signInWithOtp({ phone: normalized });

  if (error) {
    if (__DEV__) {
      console.warn('[auth] sendOtp failed', { code: error.code, message: error.message, phone: normalized });
    }
    return { ok: false, error: toAuthServiceError(error) };
  }
  return { ok: true, phone: normalized };
}

export async function verifyOtp(phone: string, token: string): Promise<VerifyOtpResult> {
  const trimmed = token.trim();
  if (isDevFixedOtpEnabled() && trimmed === env.devFixedOtpCode) {
    if (__DEV__) {
      console.warn('[auth] verifyOtp dev bypass (fixed code matches EXPO_PUBLIC_DEV_FIXED_OTP_CODE)');
    }
    return establishDemoSupabaseSession();
  }

  const { error } = await supabase.auth.verifyOtp({
    phone,
    token: trimmed,
    type: 'sms',
  });

  if (error) {
    return { ok: false, error: toAuthServiceError(error) };
  }
  return { ok: true };
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<DummySignInResult> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) return { ok: false, error: toAuthServiceError(error) };
  return { ok: true };
}

export async function signOut(): Promise<SignOutResult> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { ok: false, error: toAuthServiceError(error) };
  }
  return { ok: true };
}

export async function getCurrentSession(): Promise<GetCurrentSessionResult> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    return { ok: false, error: toAuthServiceError(error) };
  }
  return { ok: true, session: data.session ?? null };
}
