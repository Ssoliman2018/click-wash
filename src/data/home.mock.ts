import type { HomeScreenData } from '../types/homeScreen';

/**
 * Static home payload — swap for API/hooks later.
 * Set `emptyRecentRequests` to true to preview the empty requests strip.
 */
export const HOME_MOCK_CONFIG = {
  emptyRecentRequests: false,
};

const recentRequests = HOME_MOCK_CONFIG.emptyRecentRequests
  ? []
  : [
      {
        id: 'req-1',
        status: 'confirmed' as const,
        serviceTitle: 'Signature Wash',
        scheduledLabel: 'Oct 25',
        vehicleLabel: 'Tesla Model 3',
        listPill: 'scheduled' as const,
      },
      {
        id: 'req-2',
        status: 'completed' as const,
        serviceTitle: 'Basic Exterior',
        scheduledLabel: 'Oct 12',
        vehicleLabel: 'Honda Civic',
        listPill: 'completed' as const,
      },
    ];

export const MOCK_HOME_SCREEN_DATA: HomeScreenData = {
  greeting: {
    displayName: 'Alex',
    headline: 'Your car is ready for a shine.',
  },
  locationLine: 'Beverly Hills, CA',
  upcomingHero: {
    dayLabel: 'Tomorrow',
    timeRange: '10:00 AM - 12:00 PM',
    serviceName: 'Premium Detail',
  },
  subscription: null,
  washDays: [],
  serviceShortcuts: [
    { id: 'extra', title: 'Extra Service', subtitle: undefined, icon: 'sparkles' },
    { id: 'schedule', title: 'Schedule', subtitle: undefined, icon: 'calendar' },
    { id: 'billing', title: 'Billing', subtitle: undefined, icon: 'card' },
    { id: 'vehicles', title: 'My Vehicles', subtitle: undefined, icon: 'car-sport' },
  ],
  quickActions: [],
  recentRequests,
  promo: {
    title: 'Unlimited Washes',
    body: 'Subscribe to our Premium plan and keep your car shining every day.',
    cta: undefined,
  },
};
