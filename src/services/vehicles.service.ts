import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import type { ID, Vehicle } from '../types';

export type VehiclesServiceError = {
  message: string;
  code?: string;
};

function toError(error: PostgrestError | null): VehiclesServiceError {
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

export type CreateVehiclePayload = Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>;
export type UpdateVehiclePayload = Partial<
  Omit<Vehicle, 'id' | 'user_id' | 'created_at' | 'updated_at'>
>;

export type ListVehiclesResult =
  | { ok: true; data: Vehicle[] }
  | { ok: false; error: VehiclesServiceError };

export type VehicleByIdResult =
  | { ok: true; data: Vehicle | null }
  | { ok: false; error: VehiclesServiceError };

export type CreateVehicleResult =
  | { ok: true; data: Vehicle }
  | { ok: false; error: VehiclesServiceError };

export type UpdateVehicleResult =
  | { ok: true; data: Vehicle }
  | { ok: false; error: VehiclesServiceError };

export type DeleteVehicleResult =
  | { ok: true }
  | { ok: false; error: VehiclesServiceError };

export async function getVehicles(userId: ID): Promise<ListVehiclesResult> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: (data ?? []) as Vehicle[] };
}

export async function getVehicleById(id: ID): Promise<VehicleByIdResult> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Vehicle | null };
}

export async function createVehicle(
  payload: CreateVehiclePayload,
): Promise<CreateVehicleResult> {
  const { data, error } = await supabase
    .from('vehicles')
    .insert(payload)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Vehicle };
}

export async function updateVehicle(
  id: ID,
  payload: UpdateVehiclePayload,
): Promise<UpdateVehicleResult> {
  const { data, error } = await supabase
    .from('vehicles')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Vehicle };
}

export async function deleteVehicle(id: ID): Promise<DeleteVehicleResult> {
  const { error } = await supabase.from('vehicles').delete().eq('id', id);

  if (error) return { ok: false, error: toError(error) };
  return { ok: true };
}
