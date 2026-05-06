import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import type { ID, Profile } from '../types';

export type ProfilesServiceError = {
  message: string;
  code?: string;
};

function toError(error: PostgrestError | null): ProfilesServiceError {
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

export type ProfileResult =
  | { ok: true; data: Profile | null }
  | { ok: false; error: ProfilesServiceError };

export type SaveProfileNameResult =
  | { ok: true; data: Profile }
  | { ok: false; error: ProfilesServiceError };

export type UpsertOnboardingResult =
  | { ok: true; data: Profile }
  | { ok: false; error: ProfilesServiceError };

/** After email sign-up (session present): save compound, address, phone, name. */
export async function upsertOnboardingProfile(
  userId: ID,
  fields: {
    full_name: string;
    phone: string;
    compound: string;
    address_line: string;
  },
): Promise<UpsertOnboardingResult> {
  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError) return { ok: false, error: toError(fetchError) };

  if (existing) {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: fields.full_name,
        phone: fields.phone,
        compound: fields.compound,
        address_line: fields.address_line,
      })
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) return { ok: false, error: toError(error) };
    return { ok: true, data: data as Profile };
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      full_name: fields.full_name,
      phone: fields.phone,
      compound: fields.compound,
      address_line: fields.address_line,
      avatar_url: null,
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Profile };
}

export async function getProfile(userId: ID): Promise<ProfileResult> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Profile | null };
}

/** Creates or updates only `full_name` without clearing other columns. */
export async function saveProfileDisplayName(
  userId: ID,
  fullName: string | null,
): Promise<SaveProfileNameResult> {
  const trimmed = fullName?.trim() ? fullName.trim() : null;

  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError) return { ok: false, error: toError(fetchError) };

  if (existing) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ full_name: trimmed })
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) return { ok: false, error: toError(error) };
    return { ok: true, data: data as Profile };
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      full_name: trimmed,
      phone: null,
      avatar_url: null,
      compound: null,
      address_line: null,
    })
    .select('*')
    .single();

  if (error) return { ok: false, error: toError(error) };
  return { ok: true, data: data as Profile };
}
