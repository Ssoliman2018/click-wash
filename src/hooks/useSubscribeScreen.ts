import { SUBSCRIBE_MOCK } from '../data/subscribe.mock';

export function useSubscribeScreen() {
  return {
    isSubscribed: SUBSCRIBE_MOCK.status === 'subscribed',
    paymentPendingReview: SUBSCRIBE_MOCK.paymentPendingReview,
  };
}
