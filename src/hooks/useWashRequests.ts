import { useRequestsStore } from '../store/requests.store';

/** Requests UI facade — replace store with Supabase-backed services later. */
export function useWashRequests() {
  const requests = useRequestsStore((s) => s.requests);
  const draft = useRequestsStore((s) => s.draft);
  const setDraftVehicle = useRequestsStore((s) => s.setDraftVehicle);
  const setDraftSchedule = useRequestsStore((s) => s.setDraftSchedule);
  const setDraftExtras = useRequestsStore((s) => s.setDraftExtras);
  const clearDraft = useRequestsStore((s) => s.clearDraft);
  const submitDraft = useRequestsStore((s) => s.submitDraft);
  const getRequestById = useRequestsStore((s) => s.getRequestById);
  const cancelRequest = useRequestsStore((s) => s.cancelRequest);

  return {
    requests,
    isEmpty: requests.length === 0,
    draft,
    setDraftVehicle,
    setDraftSchedule,
    setDraftExtras,
    clearDraft,
    submitDraft,
    getRequestById,
    cancelRequest,
  };
}
