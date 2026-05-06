import { z } from 'zod';

import type { Vehicle, VehicleSide } from '../types';

/** Fixed order for UI and “first image” fallback on list rows. */
export const VEHICLE_SIDES: readonly VehicleSide[] = ['front', 'rear', 'left', 'right'] as const;

export const VEHICLE_SIDE_LABELS: Record<VehicleSide, string> = {
  front: 'Front',
  rear: 'Rear',
  left: 'Left side',
  right: 'Right side',
};

/** Prefer `thumbnail_url`, else first populated side URL. */
export function vehicleDisplayImageUrl(
  v: Pick<Vehicle, 'thumbnail_url' | 'side_photo_urls'>,
): string | null {
  const thumb = v.thumbnail_url?.trim();
  if (thumb) return thumb;
  const sides = v.side_photo_urls;
  if (!sides || typeof sides !== 'object') return null;
  for (const key of VEHICLE_SIDES) {
    const u = sides[key];
    if (typeof u === 'string' && u.trim().length > 0) return u.trim();
  }
  return null;
}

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
