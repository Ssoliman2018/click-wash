import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { ID, RequestStatus } from '../types';
import {
  createRequest,
  getRequestById,
  getRequests,
  updateRequestStatus,
} from '../services/requests.service';
import type { ServiceRequestWithExtras } from '../utils/washRequestMap';
import type { CreateServiceRequestPayload } from '../services/requests.service';

function assertOk<T>(
  result: { ok: true; data: T } | { ok: false; error: { message: string } },
): T {
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}

const requestRoot = ['service_requests'] as const;

export const requestKeys = {
  all: requestRoot,
  lists: () => [...requestRoot, 'list'] as const,
  list: (userId: ID) => [...requestRoot, 'list', userId] as const,
  details: () => [...requestRoot, 'detail'] as const,
  detail: (id: ID) => [...requestRoot, 'detail', id] as const,
  listPending: [...requestRoot, 'list', 'pending'] as const,
  detailPending: [...requestRoot, 'detail', 'pending'] as const,
};

/**
 * Service requests list + create + status update for a user.
 */
export function useRequests(userId: ID | undefined) {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: userId ? requestKeys.list(userId) : requestKeys.listPending,
    queryFn: async () => {
      if (!userId) return [] as ServiceRequestWithExtras[];
      return assertOk(await getRequests(userId));
    },
    enabled: Boolean(userId),
  });

  const createMutation = useMutation({
    mutationFn: async (payload: CreateServiceRequestPayload) =>
      assertOk(await createRequest(payload)),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: requestKeys.list(created.user_id),
      });
      void queryClient.invalidateQueries({
        queryKey: requestKeys.detail(created.id),
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: ID; status: RequestStatus }) =>
      assertOk(await updateRequestStatus(id, status)),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: requestKeys.list(updated.user_id),
      });
      void queryClient.invalidateQueries({
        queryKey: requestKeys.detail(updated.id),
      });
    },
  });

  return {
    data: listQuery.data,
    requests: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isFetching: listQuery.isFetching,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
    createRequest: createMutation,
    updateRequestStatus: updateStatusMutation,
  };
}

/** Single service request (detail screens). */
export function useRequest(id: ID | undefined) {
  return useQuery({
    queryKey: id ? requestKeys.detail(id) : requestKeys.detailPending,
    queryFn: async () => {
      if (!id) return null;
      return assertOk(await getRequestById(id));
    },
    enabled: Boolean(id),
  });
}
