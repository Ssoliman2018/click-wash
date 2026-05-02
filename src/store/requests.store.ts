import { create } from 'zustand';

import type { ID } from '../types';
import type { WashRequestRecord, WashRequestStatus } from '../types/washRequest';
import { useGarageStore } from './garage.store';

const MOCK_USER_ID: ID = 'local-user';

function newId(): ID {
  return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function now(): string {
  return new Date().toISOString();
}

const initialDraft = () => ({
  vehicleId: null as ID | null,
  scheduledDate: null as string | null,
  timeSlotLabel: null as string | null,
  extraCodes: [] as string[],
});

type Draft = ReturnType<typeof initialDraft>;

type RequestsError = { message: string };

type RequestsState = {
  requests: WashRequestRecord[];
  draft: Draft;
  setDraftVehicle: (id: ID) => void;
  setDraftSchedule: (dateYmd: string, timeSlotLabel: string) => void;
  setDraftExtras: (codes: string[]) => void;
  clearDraft: () => void;
  submitDraft: () => { ok: true; id: ID } | { ok: false; error: RequestsError };
  getRequestById: (id: ID) => WashRequestRecord | undefined;
  cancelRequest: (id: ID) => { ok: true } | { ok: false; error: RequestsError };
};

function vehicleLabel(vehicleId: ID): string {
  const v = useGarageStore.getState().getVehicleById(vehicleId);
  if (!v) return 'Vehicle';
  return [v.make, v.model].filter(Boolean).join(' ') || v.plate_number || 'Vehicle';
}

export const useRequestsStore = create<RequestsState>((set, get) => ({
  requests: [],
  draft: initialDraft(),

  getRequestById: (id) => get().requests.find((r) => r.id === id),

  setDraftVehicle: (id) =>
    set((s) => ({
      draft: { ...s.draft, vehicleId: id },
    })),

  setDraftSchedule: (dateYmd, timeSlotLabel) =>
    set((s) => ({
      draft: { ...s.draft, scheduledDate: dateYmd, timeSlotLabel },
    })),

  setDraftExtras: (codes) =>
    set((s) => ({
      draft: { ...s.draft, extraCodes: codes },
    })),

  clearDraft: () => set({ draft: initialDraft() }),

  submitDraft: () => {
    const { draft } = get();
    if (!draft.vehicleId || !draft.scheduledDate || !draft.timeSlotLabel) {
      return { ok: false as const, error: { message: 'Select vehicle, date, and time.' } };
    }
    const ts = now();
    const row: WashRequestRecord = {
      id: newId(),
      vehicle_id: draft.vehicleId,
      vehicleLabel: vehicleLabel(draft.vehicleId),
      status: 'pending',
      scheduled_at: `${draft.scheduledDate}T12:00:00.000Z`,
      time_slot_label: draft.timeSlotLabel,
      extra_service_codes: [...draft.extraCodes],
      created_at: ts,
      updated_at: ts,
    };
    set((s) => ({
      requests: [row, ...s.requests],
      draft: initialDraft(),
    }));
    return { ok: true as const, id: row.id };
  },

  cancelRequest: (id) => {
    const exists = get().requests.some((r) => r.id === id);
    if (!exists) return { ok: false as const, error: { message: 'Request not found.' } };
    const ts = now();
    set((s) => ({
      requests: s.requests.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'cancelled' as WashRequestStatus,
              updated_at: ts,
            }
          : r,
      ),
    }));
    return { ok: true as const };
  },
}));
