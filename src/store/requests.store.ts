import { create } from 'zustand';

import type { ID } from '../types';

const initialDraft = () => ({
  vehicleId: null as ID | null,
  scheduledDate: null as string | null,
  timeSlotLabel: null as string | null,
  extraCodes: [] as string[],
});

type Draft = ReturnType<typeof initialDraft>;

type RequestsDraftState = {
  draft: Draft;
  setDraftVehicle: (id: ID) => void;
  setDraftSchedule: (dateYmd: string, timeSlotLabel: string) => void;
  setDraftExtras: (codes: string[]) => void;
  clearDraft: () => void;
};

/** Booking wizard draft only — list/create/cancel live in Supabase via `useWashRequests`. */
export const useRequestsStore = create<RequestsDraftState>((set) => ({
  draft: initialDraft(),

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
}));
