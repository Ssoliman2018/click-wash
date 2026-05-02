import type { RequestStatus } from './index';

/** Same union as `RequestStatus` / `service_requests.status`. */
export type HomeRequestStatus = RequestStatus;

export type HomeGreeting = {
  displayName: string;
  headline: string;
};

export type HomeSubscriptionSummary = {
  planName: string;
  statusLabel: string;
  renewsOn: string | null;
  washesRemaining: number | null;
};

export type HomeWashDay = {
  id: string;
  label: string;
  date: string;
  subtitle?: string;
};

export type HomeQuickAction = {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
};

export type HomeRequestPreview = {
  id: string;
  status: HomeRequestStatus;
  scheduledLabel: string;
  vehicleLabel: string;
  /** Bold title on the recent row (e.g. wash package name). */
  serviceTitle?: string;
  /** Visily-style list pill: scheduled (blue) vs completed (outline). */
  listPill?: 'scheduled' | 'completed';
};

export type HomePromoBanner = {
  title: string;
  body: string;
  cta?: string;
};

/** Hero “Upcoming schedule” card on the home dashboard. */
export type HomeUpcomingHero = {
  dayLabel: string;
  timeRange: string;
  serviceName: string;
};

/** Shape consumed by the Home tab — replace source with React Query / services later. */
export type HomeScreenData = {
  greeting: HomeGreeting;
  /** e.g. “Beverly Hills, CA” under the greeting */
  locationLine: string;
  /** Large gradient card; null hides the block. */
  upcomingHero: HomeUpcomingHero | null;
  subscription: HomeSubscriptionSummary | null;
  washDays: HomeWashDay[];
  /** Row of circular shortcuts under the hero (Visily service icons). */
  serviceShortcuts: HomeQuickAction[];
  quickActions: HomeQuickAction[];
  recentRequests: HomeRequestPreview[];
  promo: HomePromoBanner | null;
};
