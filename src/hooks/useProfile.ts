import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getProfile, saveProfileDisplayName } from '../services/profiles.service';
import type { ID, Profile } from '../types';

function assertOk<T>(
  result: { ok: true; data: T } | { ok: false; error: { message: string } },
): T {
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}

const profileRoot = ['profiles'] as const;

export const profileKeys = {
  all: profileRoot,
  detail: (userId: ID) => [...profileRoot, 'detail', userId] as const,
  detailPending: [...profileRoot, 'detail', 'pending'] as const,
};

export function useProfile(userId: ID | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: userId ? profileKeys.detail(userId) : profileKeys.detailPending,
    queryFn: async () => {
      if (!userId) return null;
      return assertOk(await getProfile(userId));
    },
    enabled: Boolean(userId),
  });

  const saveDisplayName = useMutation({
    mutationFn: async (fullName: string | null) => {
      if (!userId) throw new Error('Not signed in.');
      return assertOk(await saveProfileDisplayName(userId, fullName));
    },
    onSuccess: (saved: Profile) => {
      void queryClient.setQueryData(profileKeys.detail(saved.user_id), saved);
    },
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    saveDisplayName,
  };
}
