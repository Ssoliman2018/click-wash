import { z } from 'zod';

import type { Vehicle } from '../types';

/** Single-line title for list cards (prefers explicit `label`, else make + model). */
export function vehicleListTitle(vehicle: Pick<Vehicle, 'label' | 'make' | 'model'>): string {
  const fromLabel = vehicle.label?.trim();
  if (fromLabel) return fromLabel;
  const joined = [vehicle.make, vehicle.model].filter(Boolean).join(' ').trim();
  return joined || 'Vehicle';
}

export const vehicleFormSchema = z.object({
  make: z.string().trim().min(1, 'Brand is required'),
  model: z.string().trim().min(1, 'Model is required'),
  year: z
    .union([z.literal(''), z.string().regex(/^\d{4}$/, 'Use a 4-digit year')])
    .transform((v) => (v === '' ? null : Number.parseInt(v, 10))),
  color: z.string().trim().min(1, 'Color is required'),
  plate_number: z.string().trim().min(1, 'Plate number is required'),
});

/** Parsed output (submit handler). */
export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

/** Raw form values (defaultValues / Controller). */
export type VehicleFormInput = z.input<typeof vehicleFormSchema>;
