import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { ID, Subscription, SubscriptionPayment } from '../types';
import {
  createSubscription,
  getCurrentSubscription,
  getSubscriptionPayments,
  uploadPaymentReceipt,
} from '../services/subscriptions.service';
import type {
  CreateSubscriptionPayload,
  UploadPaymentReceiptInput,
} from '../services/subscriptions.service';

function assertOk<T>(
  result: { ok: true; data: T } | { ok: false; error: { message: string } },
): T {
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}

function assertOkVoid(
  result: { ok: true } | { ok: false; error: { message: string } },
): void {
  if (!result.ok) throw new Error(result.error.message);
}

export type UploadPaymentReceiptVariables = UploadPaymentReceiptInput & {
  userId: ID;
};

const subscriptionRoot = ['subscriptions'] as const;

export const subscriptionKeys = {
  all: subscriptionRoot,
  current: (userId: ID) => [...subscriptionRoot, 'current', userId] as const,
  payments: (userId: ID) => [...subscriptionRoot, 'payments', userId] as const,
  currentPending: [...subscriptionRoot, 'current', 'pending'] as const,
  paymentsPending: [...subscriptionRoot, 'payments', 'pending'] as const,
};

/**
 * Current subscription row + payment history + related mutations.
 */
export function useSubscription(userId: ID | undefined) {
  const queryClient = useQueryClient();

  const currentQuery = useQuery({
    queryKey: userId ? subscriptionKeys.current(userId) : subscriptionKeys.currentPending,
    queryFn: async () => {
      if (!userId) return null as Subscription | null;
      return assertOk(await getCurrentSubscription(userId));
    },
    enabled: Boolean(userId),
  });

  const paymentsQuery = useQuery({
    queryKey: userId ? subscriptionKeys.payments(userId) : subscriptionKeys.paymentsPending,
    queryFn: async () => {
      if (!userId) return [] as SubscriptionPayment[];
      return assertOk(await getSubscriptionPayments(userId));
    },
    enabled: Boolean(userId),
  });

  const createMutation = useMutation({
    mutationFn: async (payload: CreateSubscriptionPayload) =>
      assertOk(await createSubscription(payload)),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: subscriptionKeys.current(created.user_id),
      });
      void queryClient.invalidateQueries({
        queryKey: subscriptionKeys.payments(created.user_id),
      });
    },
  });

  const uploadReceiptMutation = useMutation({
    mutationFn: async ({
      userId: ownerId,
      ...input
    }: UploadPaymentReceiptVariables) => {
      assertOkVoid(await uploadPaymentReceipt(input));
      return ownerId;
    },
    onSuccess: (ownerId) => {
      void queryClient.invalidateQueries({
        queryKey: subscriptionKeys.payments(ownerId),
      });
    },
  });

  return {
    subscription: currentQuery.data ?? null,
    payments: paymentsQuery.data ?? [],
    isLoading: currentQuery.isLoading || paymentsQuery.isLoading,
    isFetching: currentQuery.isFetching || paymentsQuery.isFetching,
    isError: currentQuery.isError || paymentsQuery.isError,
    error: currentQuery.error ?? paymentsQuery.error,
    refetchSubscription: currentQuery.refetch,
    refetchPayments: paymentsQuery.refetch,
    refetchAll: () =>
      Promise.all([currentQuery.refetch(), paymentsQuery.refetch()]) as Promise<
        [unknown, unknown]
      >,
    createSubscription: createMutation,
    uploadPaymentReceipt: uploadReceiptMutation,
  };
}
