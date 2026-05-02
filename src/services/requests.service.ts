import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import type { ID, RequestStatus, ServiceRequest } from '../types';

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
  | { ok: true; data: ServiceRequest[] }
  | { ok: false; error: RequestsServiceError };

export type ServiceRequestByIdResult =
  | { ok: true; data: ServiceRequest | null }
  | { ok: false; error: RequestsServiceError };

export type CreateServiceRequestResult =
  | { ok: true; data: ServiceRequest }
  | { ok: false; error: RequestsServiceError };

export type UpdateRequestStatusResult =
  | { ok: true; data: ServiceRequest }
  | { ok: false; error: RequestsServiceError };

export async function getRequests(userId: ID): Promise<ListServiceRequestsResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: (data ?? []) as ServiceRequest[] };
}

export async function getRequestById(id: ID): Promise<ServiceRequestByIdResult> {
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as ServiceRequest | null };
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
