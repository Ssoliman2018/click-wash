import { create } from 'zustand';

import type { ID, Vehicle } from '../types';
import type { VehicleFormValues } from '../validations/vehicle';

const MOCK_USER_ID: ID = 'local-user';

function newId(): ID {
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function now(): string {
  return new Date().toISOString();
}

function presetHexForColor(name: string | null | undefined): string | undefined {
  if (!name) return undefined;
  const m: Record<string, string> = {
    white: '#FFFFFF',
    black: '#171717',
    silver: '#D1D5DB',
    blue: '#1D4ED8',
    red: '#DC2626',
  };
  return m[name.trim().toLowerCase()];
}

function toVehicleRow(input: VehicleFormValues, overrides: Partial<Vehicle>): Vehicle {
  const ts = now();
  return {
    id: overrides.id ?? newId(),
    user_id: MOCK_USER_ID,
    label: `${input.make} ${input.model}`.trim(),
    plate_number: input.plate_number,
    make: input.make,
    model: input.model,
    color: input.color,
    year: input.year,
    is_default: overrides.is_default ?? false,
    created_at: overrides.created_at ?? ts,
    updated_at: ts,
    color_hex: overrides.color_hex ?? presetHexForColor(input.color),
    thumbnail_url: overrides.thumbnail_url,
  };
}

function seedVehicles(): Vehicle[] {
  const ts = now();
  return [
    {
      id: 'seed_toyota_camry',
      user_id: MOCK_USER_ID,
      label: 'Toyota Camry SE',
      plate_number: 'ABC-1234',
      make: 'Toyota',
      model: 'Camry SE',
      color: 'Midnight Blue',
      color_hex: '#1E3A8A',
      year: 2022,
      is_default: true,
      thumbnail_url:
        'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&auto=format&fit=crop&q=70',
      created_at: ts,
      updated_at: ts,
    },
    {
      id: 'seed_honda_civic',
      user_id: MOCK_USER_ID,
      label: 'Honda Civic Sport',
      plate_number: 'XYZ-9876',
      make: 'Honda',
      model: 'Civic Sport',
      color: 'Lunar Silver',
      color_hex: '#D1D5DB',
      year: 2020,
      is_default: false,
      thumbnail_url:
        'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=400&auto=format&fit=crop&q=70',
      created_at: ts,
      updated_at: ts,
    },
    {
      id: 'seed_ford_f150',
      user_id: MOCK_USER_ID,
      label: 'Ford F-150 Lariat',
      plate_number: 'TRK-5555',
      make: 'Ford',
      model: 'F-150 Lariat',
      color: 'Shadow Black',
      color_hex: '#171717',
      year: 2023,
      is_default: false,
      thumbnail_url:
        'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&auto=format&fit=crop&q=70',
      created_at: ts,
      updated_at: ts,
    },
  ];
}

type GarageError = { message: string };

type GarageState = {
  vehicles: Vehicle[];
  addVehicle: (input: VehicleFormValues) => { ok: true; id: ID } | { ok: false; error: GarageError };
  updateVehicle: (
    id: ID,
    input: VehicleFormValues,
  ) => { ok: true } | { ok: false; error: GarageError };
  deleteVehicle: (id: ID) => { ok: true } | { ok: false; error: GarageError };
  setDefaultVehicle: (id: ID) => { ok: true } | { ok: false; error: GarageError };
  getVehicleById: (id: ID) => Vehicle | undefined;
};

export const useGarageStore = create<GarageState>((set, get) => ({
  /** Demo garage — replace with `[]` when wiring Supabase. */
  vehicles: seedVehicles(),

  getVehicleById: (id) => get().vehicles.find((v) => v.id === id),

  addVehicle: (input) => {
    const row = toVehicleRow(input, {
      is_default: get().vehicles.length === 0,
    });
    set((s) => ({
      vehicles: [...s.vehicles, row],
    }));
    return { ok: true as const, id: row.id };
  },

  updateVehicle: (id, input) => {
    const existing = get().vehicles.find((v) => v.id === id);
    if (!existing) {
      return { ok: false as const, error: { message: 'Vehicle not found.' } };
    }
    const updated = toVehicleRow(input, {
      id: existing.id,
      is_default: existing.is_default,
      created_at: existing.created_at,
      thumbnail_url: existing.thumbnail_url,
      color_hex: presetHexForColor(input.color) ?? existing.color_hex,
    });
    set((s) => ({
      vehicles: s.vehicles.map((v) => (v.id === id ? updated : v)),
    }));
    return { ok: true as const };
  },

  deleteVehicle: (id) => {
    const exists = get().vehicles.some((v) => v.id === id);
    if (!exists) {
      return { ok: false as const, error: { message: 'Vehicle not found.' } };
    }
    set((s) => {
      const next = s.vehicles.filter((v) => v.id !== id);
      if (next.length > 0 && !next.some((v) => v.is_default)) {
        next[0] = { ...next[0], is_default: true, updated_at: now() };
      }
      return { vehicles: next };
    });
    return { ok: true as const };
  },

  setDefaultVehicle: (id) => {
    const exists = get().vehicles.some((v) => v.id === id);
    if (!exists) {
      return { ok: false as const, error: { message: 'Vehicle not found.' } };
    }
    const ts = now();
    set((s) => ({
      vehicles: s.vehicles.map((v) => ({
        ...v,
        is_default: v.id === id,
        updated_at: ts,
      })),
    }));
    return { ok: true as const };
  },
}));
