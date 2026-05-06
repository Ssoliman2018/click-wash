import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import type { ID, RequestStatus, ServiceRequest } from '../types';
import type { ServiceRequestWithExtras } from '../utils/washRequestMap';

export type RequestsServiceError = {
  message: string;
  code?: string;
};

function toError(error: PostgrestError | null): RequestsServiceError {
  if (!error) {
    return { message: 'Something went wrong. Please try again.' };
  }
  const msg = error.message?.trim() || 'Request failed';
  const mapped =
    error.code === 'PGRST116'
      ? 'Not found.'
      : error.code === '23505'
        ? 'This record already exists.'
        : error.code === '23503'
          ? 'Related record is missing or invalid.'
          : undefined;
  const message =
    mapped ?? (msg.length > 160 ? `${msg.slice(0, 157)}…` : msg);
  return { message, code: error.code };
}

export type CreateServiceRequestPayload = Omit<
  ServiceRequest,
  'id' | 'created_at' | 'updated_at'
>;

export type ListServiceRequestsResult =
  | { ok: true; data: ServiceRequestWithExtras[] }
  | { ok: false; error: RequestsServiceError };

export type ServiceRequestByIdResult =
  | { ok: true; data: ServiceRequestWithExtras | null }
  | { ok: false; error: RequestsServiceError };

export type ExtraLineInput = {
  code: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
};

export type CreateServiceRequestResult =
  | { ok: true; data: ServiceRequest }
  | { ok: false; error: RequestsServiceError };

export type UpdateRequestStatusResult =
  | { ok: true; data: ServiceRequest }
  | { ok: false; error: RequestsServiceError };

const requestSelect = '*, extra_services(*)';

function normalizeRequestRow(row: ServiceRequestWithExtras): ServiceRequestWithExtras {
  return {
    ...row,
    extra_services: row.extra_services ?? [],
  };
}

export async function getRequests(userId: ID): Promise<ListServiceRequestsResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .select(requestSelect)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { ok: false, error: toError(error) };
  const rows = (data ?? []) as ServiceRequestWithExtras[];
  return { ok: true, data: rows.map(normalizeRequestRow) };
}

export async function getRequestById(id: ID): Promise<ServiceRequestByIdResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .select(requestSelect)
    .eq('id', id)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  if (!data) return { ok: true, data: null };
  return { ok: true, data: normalizeRequestRow(data as ServiceRequestWithExtras) };
}

export async function createRequest(
  payload: CreateServiceRequestPayload,
): Promise<CreateServiceRequestResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .insert(payload)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as ServiceRequest };
}

/** Creates the wash request then line items (same user; RLS must allow both). */
export async function createRequestWithExtras(
  payload: CreateServiceRequestPayload,
  extras: ExtraLineInput[],
): Promise<CreateServiceRequestResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .insert(payload)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  const row = data as ServiceRequest;

  if (extras.length > 0) {
    const lines = extras.map((e) => ({
      service_request_id: row.id,
      code: e.code,
      name: e.name,
      quantity: e.quantity,
      unit_price_cents: e.unit_price_cents,
    }));
    const { error: linesError } = await supabase.from('extra_services').insert(lines);
    if (linesError) return { ok: false, error: toError(linesError) };
  }

  return { ok: true, data: row };
}

export async function updateRequestStatus(
  id: ID,
  status: RequestStatus,
): Promise<UpdateRequestStatusResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as ServiceRequest };
}
