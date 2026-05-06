import type { ExtraService, ServiceRequest, Vehicle } from '../types';
import type { WashRequestRecord, WashRequestStatus } from '../types/washRequest';

export type ServiceRequestWithExtras = ServiceRequest & {
  extra_services: ExtraService[] | null;
};

function toWashStatus(status: ServiceRequest['status']): WashRequestStatus {
  if (status === 'draft') return 'pending';
  return status;
}

export function serviceRequestToWashRecord(
  r: ServiceRequestWithExtras,
  vehiclesById: Map<string, Vehicle>,
): WashRequestRecord {
  const veh = vehiclesById.get(r.vehicle_id);
  const vehicleLabel =
    veh != null
      ? [veh.make, veh.model].filter(Boolean).join(' ') || veh.plate_number || 'Vehicle'
      : 'Vehicle';
  const extras = r.extra_services ?? [];
  return {
    id: r.id,
    vehicle_id: r.vehicle_id,
    vehicleLabel,
    status: toWashStatus(r.status),
    scheduled_at: r.scheduled_at,
    time_slot_label: r.time_slot_label,
    extra_service_codes: extras.map((e) => e.code),
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}
