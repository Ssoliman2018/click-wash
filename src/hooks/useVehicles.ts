import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { ID, Vehicle } from '../types';
import {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicles,
  updateVehicle,
} from '../services/vehicles.service';
import type {
  CreateVehiclePayload,
  UpdateVehiclePayload,
} from '../services/vehicles.service';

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

const vehicleRoot = ['vehicles'] as const;

export const vehicleKeys = {
  all: vehicleRoot,
  lists: () => [...vehicleRoot, 'list'] as const,
  list: (userId: ID) => [...vehicleRoot, 'list', userId] as const,
  details: () => [...vehicleRoot, 'detail'] as const,
  detail: (id: ID) => [...vehicleRoot, 'detail', id] as const,
  /** Stable key when `userId` is not yet known (query disabled). */
  listPending: [...vehicleRoot, 'list', 'pending'] as const,
  detailPending: [...vehicleRoot, 'detail', 'pending'] as const,
};

/**
 * Vehicles list + mutations for a user. Mutations invalidate list and affected detail keys.
 */
export function useVehicles(userId: ID | undefined) {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: userId ? vehicleKeys.list(userId) : vehicleKeys.listPending,
    queryFn: async () => {
      if (!userId) return [] as Vehicle[];
      return assertOk(await getVehicles(userId));
    },
    enabled: Boolean(userId),
  });

  const createMutation = useMutation({
    mutationFn: async (payload: CreateVehiclePayload) =>
      assertOk(await createVehicle(payload)),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: vehicleKeys.list(created.user_id),
      });
      void queryClient.invalidateQueries({
        queryKey: vehicleKeys.detail(created.id),
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: ID;
      payload: UpdateVehiclePayload;
    }) => assertOk(await updateVehicle(id, payload)),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: vehicleKeys.list(updated.user_id),
      });
      void queryClient.invalidateQueries({
        queryKey: vehicleKeys.detail(updated.id),
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ id, userId }: { id: ID; userId: ID }) => {
      assertOkVoid(await deleteVehicle(id));
      return { id, userId };
    },
    onSuccess: ({ userId, id }) => {
      void queryClient.invalidateQueries({ queryKey: vehicleKeys.list(userId) });
      void queryClient.removeQueries({ queryKey: vehicleKeys.detail(id) });
    },
  });

  return {
    data: listQuery.data,
    vehicles: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isFetching: listQuery.isFetching,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
    createVehicle: createMutation,
    updateVehicle: updateMutation,
    deleteVehicle: deleteMutation,
  };
}

/** Single vehicle by id (detail screens). */
export function useVehicle(id: ID | undefined) {
  return useQuery({
    queryKey: id ? vehicleKeys.detail(id) : vehicleKeys.detailPending,
    queryFn: async () => {
      if (!id) return null;
      return assertOk(await getVehicleById(id));
    },
    enabled: Boolean(id),
  });
}
