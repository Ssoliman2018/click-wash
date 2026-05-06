import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { EXTRA_SERVICE_OPTIONS } from '../data/extraServices.catalog';
import {
  createRequestWithExtras,
  updateRequestStatus,
  type CreateServiceRequestPayload,
} from '../services/requests.service';
import { useAuthStore } from '../store/auth.store';
import { useRequestsStore } from '../store/requests.store';
import type { ID } from '../types';
import type { WashRequestRecord } from '../types/washRequest';
import { serviceRequestToWashRecord } from '../utils/washRequestMap';
import { requestKeys, useRequests } from './useRequests';
import { useVehicles } from './useVehicles';

/**
 * Wash requests list + booking draft + Supabase mutations.
 */
export function useWashRequests() {
  const userId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();
  const draft = useRequestsStore((s) => s.draft);
  const setDraftVehicle = useRequestsStore((s) => s.setDraftVehicle);
  const setDraftSchedule = useRequestsStore((s) => s.setDraftSchedule);
  const setDraftExtras = useRequestsStore((s) => s.setDraftExtras);
  const clearDraft = useRequestsStore((s) => s.clearDraft);

  const { vehicles } = useVehicles(userId);
  const { requests: requestRows, isLoading, isFetching, refetch } = useRequests(userId);

  const vehiclesById = useMemo(
    () => new Map(vehicles.map((v) => [v.id, v] as const)),
    [vehicles],
  );

  const requests: WashRequestRecord[] = useMemo(
    () => (requestRows ?? []).map((r) => serviceRequestToWashRecord(r, vehiclesById)),
    [requestRows, vehiclesById],
  );

  const isEmpty = !isLoading && requests.length === 0;

  const getRequestById = useCallback(
    (id: ID) => requests.find((r) => r.id === id),
    [requests],
  );

  const submitBooking = useCallback(
    async (extraCodes: string[]) => {
      const uid = useAuthStore.getState().user?.id;
      if (!uid) {
        return { ok: false as const, error: { message: 'Not signed in.' } };
      }
      const d = useRequestsStore.getState().draft;
      if (!d.vehicleId || !d.scheduledDate || !d.timeSlotLabel) {
        return { ok: false as const, error: { message: 'Select vehicle, date, and time.' } };
      }
      const extras = extraCodes.map((code) => {
        const opt = EXTRA_SERVICE_OPTIONS.find((o) => o.code === code);
        return {
          code,
          name: opt?.name ?? code,
          quantity: 1,
          unit_price_cents: (opt?.priceEgp ?? 0) * 100,
        };
      });
      const payload: CreateServiceRequestPayload = {
        user_id: uid,
        vehicle_id: d.vehicleId,
        status: 'pending',
        scheduled_at: `${d.scheduledDate}T12:00:00.000Z`,
        time_slot_label: d.timeSlotLabel,
        completed_at: null,
        notes: null,
        service_address: null,
        service_latitude: null,
        service_longitude: null,
      };
      const result = await createRequestWithExtras(payload, extras);
      if (!result.ok) return result;
      useRequestsStore.getState().clearDraft();
      await qc.invalidateQueries({ queryKey: requestKeys.list(uid) });
      return { ok: true as const, id: result.data.id };
    },
    [qc],
  );

  const cancelRequest = useCallback(
    async (id: ID) => {
      const uid = useAuthStore.getState().user?.id;
      if (!uid) {
        return { ok: false as const, error: { message: 'Not signed in.' } };
      }
      const result = await updateRequestStatus(id, 'cancelled');
      if (!result.ok) return result;
      await qc.invalidateQueries({ queryKey: requestKeys.list(uid) });
      await qc.invalidateQueries({ queryKey: requestKeys.detail(id) });
      return { ok: true as const };
    },
    [qc],
  );

  return {
    requests,
    isEmpty,
    isLoading,
    isFetching,
    refetch,
    draft,
    setDraftVehicle,
    setDraftSchedule,
    setDraftExtras,
    clearDraft,
    submitBooking,
    getRequestById,
    cancelRequest,
  };
}
