import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import type { ID, Subscription, SubscriptionPayment } from '../types';

export type SubscriptionsServiceError = {
  message: string;
  code?: string;
};

function toError(error: PostgrestError | null): SubscriptionsServiceError {
  if (!error) {
    return { message: 'Something went wrong. Please try again.' };
  }
  const msg = error.message?.trim() || 'Request failed';
  const mapped =
    error.code === 'PGRST116'
      ? 'Not found.'
      : error.code === '23505'
        ? 'This record already exists.'
        : error.code === '23503'
          ? 'Related record is missing or invalid.'
          : undefined;
  const message =
    mapped ?? (msg.length > 160 ? `${msg.slice(0, 157)}…` : msg);
  return { message, code: error.code };
}

export type CreateSubscriptionPayload = Omit<
  Subscription,
  'id' | 'created_at' | 'updated_at'
>;

export type GetCurrentSubscriptionResult =
  | { ok: true; data: Subscription | null }
  | { ok: false; error: SubscriptionsServiceError };

export type CreateSubscriptionResult =
  | { ok: true; data: Subscription }
  | { ok: false; error: SubscriptionsServiceError };

/** Placeholder until file upload + storage are wired. */
export type UploadPaymentReceiptInput = {
  subscription_payment_id: ID;
  metadata: Record<string, unknown>;
};

export type UploadPaymentReceiptResult =
  | { ok: true }
  | { ok: false; error: SubscriptionsServiceError };

export type ListSubscriptionPaymentsResult =
  | { ok: true; data: SubscriptionPayment[] }
  | { ok: false; error: SubscriptionsServiceError };

export type SubscriptionPlanRow = {
  id: ID;
  name: string;
  price_cents: number;
  currency: string;
};

export type GetFirstActivePlanResult =
  | { ok: true; data: SubscriptionPlanRow | null }
  | { ok: false; error: SubscriptionsServiceError };

export type CreateSubscriptionPaymentResult =
  | { ok: true; data: SubscriptionPayment }
  | { ok: false; error: SubscriptionsServiceError };

export async function getFirstActivePlan(): Promise<GetFirstActivePlanResult> {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('id,name,price_cents,currency')
    .eq('active', true)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as SubscriptionPlanRow | null };
}

export async function createSubscriptionPayment(payload: {
  subscription_id: ID;
  amount_cents: number;
  currency: string;
  status: SubscriptionPayment['status'];
  provider?: string | null;
  provider_payment_id?: string | null;
  paid_at?: string | null;
}): Promise<CreateSubscriptionPaymentResult> {
  const { data, error } = await supabase
    .from('subscription_payments')
    .insert({
      subscription_id: payload.subscription_id,
      amount_cents: payload.amount_cents,
      currency: payload.currency,
      status: payload.status,
      provider: payload.provider ?? null,
      provider_payment_id: payload.provider_payment_id ?? null,
      paid_at: payload.paid_at ?? null,
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as SubscriptionPayment };
}

export async function getCurrentSubscription(
  userId: ID,
): Promise<GetCurrentSubscriptionResult> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Subscription | null };
}

export async function createSubscription(
  payload: CreateSubscriptionPayload,
): Promise<CreateSubscriptionResult> {
  const { data, error } = await supabase
    .from('subscriptions')
    .insert(payload)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Subscription };
}

/**
 * Persists receipt-related metadata on the payment row (placeholder until uploads exist).
 * Expects a `receipt_metadata` jsonb column on `subscription_payments`.
 */
export async function uploadPaymentReceipt(
  input: UploadPaymentReceiptInput,
): Promise<UploadPaymentReceiptResult> {
  const { error } = await supabase
    .from('subscription_payments')
    .update({
      receipt_metadata: input.metadata,
    })
    .eq('id', input.subscription_payment_id);

  if (error) return { ok: false, error: toError(error) };
  return { ok: true };
}

export async function getSubscriptionPayments(
  userId: ID,
): Promise<ListSubscriptionPaymentsResult> {
  const { data: subs, error: subsError } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('user_id', userId);

  if (subsError) return { ok: false, error: toError(subsError) };

  const ids = (subs ?? []).map((row) => row.id as string);
  if (ids.length === 0) {
    return { ok: true, data: [] };
  }

  const { data, error } = await supabase
    .from('subscription_payments')
    .select('*')
    .in('subscription_id', ids)
    .order('created_at', { ascending: false });

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: (data ?? []) as SubscriptionPayment[] };
}
