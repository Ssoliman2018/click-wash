import type { ID } from './index';

/** Wash job statuses shown in the requests UI (no `draft` in this flow). */
export type WashRequestStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type WashRequestRecord = {
  id: ID;
  vehicle_id: ID;
  vehicleLabel: string;
  status: WashRequestStatus;
  /** ISO timestamp (placeholder scheduling). */
  scheduled_at: string | null;
  time_slot_label: string | null;
  extra_service_codes: string[];
  created_at: string;
  updated_at: string;
};
