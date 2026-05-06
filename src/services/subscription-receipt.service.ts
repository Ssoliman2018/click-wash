import { PLAN_PRICE_EGP } from '../data/subscribe.mock';
import type { ID, Subscription, SubscriptionPayment } from '../types';
import { uploadReceipt, type ReceiptUploadFile } from './receipt-storage.service';
import {
  createSubscription,
  getCurrentSubscription,
  getFirstActivePlan,
  getSubscriptionPayments,
  createSubscriptionPayment,
  uploadPaymentReceipt,
} from './subscriptions.service';

const RECEIPT_WAITING_MSG =
  'Your receipt is already uploaded. We will activate your subscription after admin review.';
const ALREADY_ACTIVE_MSG = 'You already have an active subscription.';

export function paymentHasReceiptUpload(metadata: unknown): boolean {
  if (!metadata || typeof metadata !== 'object') return false;
  return Boolean((metadata as Record<string, unknown>).storage_path);
}

async function createPaymentForSubscription(subscription: Subscription): Promise<
  | { ok: true; subscription: Subscription; payment: SubscriptionPayment }
  | { ok: false; error: { message: string; code?: string } }
> {
  const planRes = await getFirstActivePlan();
  const plan = planRes.ok ? planRes.data : null;
  const amountCents = plan?.price_cents ?? PLAN_PRICE_EGP * 100;
  const currency = plan?.currency ?? 'EGP';

  const payRes = await createSubscriptionPayment({
    subscription_id: subscription.id,
    amount_cents: amountCents,
    currency,
    status: 'pending',
    provider: 'wallet_transfer',
    provider_payment_id: null,
    paid_at: null,
  });

  if (!payRes.ok) return { ok: false, error: payRes.error };
  return { ok: true, subscription, payment: payRes.data };
}

/**
 * Ensures a `trialing` subscription and a `pending` payment row without a receipt upload,
 * or returns an error if already active / already waiting on admin.
 */
export async function ensurePendingWalletCheckout(userId: ID): Promise<
  | { ok: true; subscription: Subscription; payment: SubscriptionPayment }
  | { ok: false; error: { message: string; code?: string } }
> {
  const subRes = await getCurrentSubscription(userId);
  if (!subRes.ok) return { ok: false, error: subRes.error };

  const subscription = subRes.data;

  if (subscription?.status === 'active') {
    return { ok: false, error: { message: ALREADY_ACTIVE_MSG } };
  }

  if (subscription?.status === 'trialing') {
    const payRes = await getSubscriptionPayments(userId);
    if (!payRes.ok) return { ok: false, error: payRes.error };
    const payments = payRes.data;

    const reuse = payments.find(
      (p) => p.status === 'pending' && !paymentHasReceiptUpload(p.receipt_metadata),
    );
    if (reuse) {
      return { ok: true, subscription, payment: reuse };
    }

    if (payments.some((p) => paymentHasReceiptUpload(p.receipt_metadata))) {
      return { ok: false, error: { message: RECEIPT_WAITING_MSG } };
    }

    return createPaymentForSubscription(subscription);
  }

  const planRes = await getFirstActivePlan();
  const plan = planRes.ok ? planRes.data : null;

  const insertRes = await createSubscription({
    user_id: userId,
    plan_id: plan?.id ?? null,
    status: 'trialing',
    current_period_start: null,
    current_period_end: null,
    cancel_at_period_end: false,
    canceled_at: null,
  });

  if (!insertRes.ok) return { ok: false, error: insertRes.error };
  return createPaymentForSubscription(insertRes.data);
}

export async function submitSubscriptionReceiptUpload(
  userId: ID,
  file: ReceiptUploadFile,
): Promise<{ ok: true } | { ok: false; error: { message: string; code?: string } }> {
  const prep = await ensurePendingWalletCheckout(userId);
  if (!prep.ok) return prep;

  const upload = await uploadReceipt(file, {
    userId,
    subscriptionPaymentId: prep.payment.id,
  });
  if (!upload.ok) {
    return { ok: false, error: { message: upload.error.message, code: upload.error.code } };
  }

  const metaRes = await uploadPaymentReceipt({
    subscription_payment_id: prep.payment.id,
    metadata: {
      storage_path: upload.data.path,
      bucket: upload.data.bucket,
      content_type: upload.data.contentType,
      uploaded_at: new Date().toISOString(),
    },
  });

  if (!metaRes.ok) return { ok: false, error: metaRes.error };
  return { ok: true };
}
