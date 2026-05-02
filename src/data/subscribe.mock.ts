/**
 * Static subscribe screen config — replace with session / API later.
 * Toggle `status` to preview subscribed vs unsubscribed layouts.
 */
export const SUBSCRIBE_MOCK = {
  /** `'unsubscribed'` | `'subscribed'` */
  status: 'unsubscribed' as 'unsubscribed' | 'subscribed',
  /** When subscribed: show “pending review” payment strip (e.g. receipt uploaded, awaiting ops). */
  paymentPendingReview: false,
} as const;

export const PLAN_PRICE_EGP = 500;
export const PLAN_NAME = 'Monthly Wash Plan';
export const PLAN_TAGLINE = 'Premium exterior & interior care';
export const WASH_FREQUENCY_LABEL = '3 washes/week';
export const NEXT_BILLING_LABEL = 'Oct 28, 2023';

/** Full weekday names included in the weekly wash schedule (Sun–Sat). */
export const WASH_SCHEDULE_DAYS = ['Sunday', 'Tuesday', 'Thursday'] as const;

export const WALLET_METHODS = ['Instapay', 'Vodafone Cash'] as const;

export const PAYMENT_INSTRUCTIONS = [
  'Send exactly 500 EGP to the wallet number shown in your confirmation SMS (or account settings once live).',
  'Use your registered name as the transfer reference so we can match your payment.',
  'After sending, upload a screenshot of the receipt below. Our team activates your plan after a quick review.',
] as const;

export type UpcomingWashPreview = {
  id: string;
  dayLabel: string;
  timeRange: string;
};

export const UPCOMING_WASHES: readonly UpcomingWashPreview[] = [
  { id: 'uw1', dayLabel: 'Sunday, Oct 15', timeRange: '11:00 PM – 4:00 AM' },
  { id: 'uw2', dayLabel: 'Tuesday, Oct 17', timeRange: '11:00 PM – 4:00 AM' },
  { id: 'uw3', dayLabel: 'Thursday, Oct 19', timeRange: '11:00 PM – 4:00 AM' },
];
