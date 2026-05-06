import { useCallback, useMemo } from 'react';

import { uploadVehicleSideImage } from '../services/vehicle-photo.service';
import type { CreateVehiclePayload, UpdateVehiclePayload } from '../services/vehicles.service';
import { useAuthStore } from '../store/auth.store';
import type { ID, Vehicle, VehicleSide, VehicleSidePhotoUrls } from '../types';
import type { VehicleFormValues } from '../validations/vehicle';
import { VEHICLE_SIDE_LABELS, VEHICLE_SIDES } from '../validations/vehicle';
import { useVehicles } from './useVehicles';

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

function formToCreatePayload(
  userId: ID,
  input: VehicleFormValues,
  isDefault: boolean,
): CreateVehiclePayload {
  return {
    user_id: userId,
    label: `${input.make} ${input.model}`.trim(),
    plate_number: input.plate_number,
    make: input.make,
    model: input.model,
    color: input.color,
    year: input.year,
    is_default: isDefault,
    color_hex: presetHexForColor(input.color) ?? null,
    thumbnail_url: null,
  };
}

function formToUpdatePayload(input: VehicleFormValues, existing: Vehicle): UpdateVehiclePayload {
  return {
    label: `${input.make} ${input.model}`.trim(),
    plate_number: input.plate_number,
    make: input.make,
    model: input.model,
    color: input.color,
    year: input.year,
    color_hex: presetHexForColor(input.color) ?? existing.color_hex ?? null,
  };
}

/**
 * Garage UI — backed by Supabase `vehicles` + React Query (`useVehicles`).
 */
export function useGarageVehicles() {
  const userId = useAuthStore((s) => s.user?.id);
  const { vehicles, isLoading, isFetching, createVehicle, updateVehicle, deleteVehicle } =
    useVehicles(userId);

  const isEmpty = !isLoading && vehicles.length === 0;

  const getVehicleById = useCallback(
    (id: ID) => vehicles.find((v) => v.id === id),
    [vehicles],
  );

  const addVehicle = useCallback(
    async (
      input: VehicleFormValues,
      sidePhotos?: Partial<
        Record<VehicleSide, { uri: string; mimeType?: string; name?: string }>
      > | null,
    ) => {
      if (!userId) {
        return { ok: false as const, error: { message: 'Not signed in.' } };
      }
      try {
        const isFirst = vehicles.length === 0;
        const payload = formToCreatePayload(userId, input, isFirst);
        const row = await createVehicle.mutateAsync(payload);

        const urls: VehicleSidePhotoUrls = {};
        const failedSides: VehicleSide[] = [];
        for (const side of VEHICLE_SIDES) {
          const file = sidePhotos?.[side];
          if (!file?.uri) continue;
          const up = await uploadVehicleSideImage({
            userId,
            vehicleId: row.id,
            side,
            file: { uri: file.uri, mimeType: file.mimeType, name: file.name },
          });
          if (!up.ok) {
            failedSides.push(side);
            continue;
          }
          urls[side] = up.publicUrl;
        }

        const hasAny = Object.keys(urls).length > 0;
        if (hasAny) {
          const thumb =
            urls.front ?? urls.rear ?? urls.left ?? urls.right ?? null;
          await updateVehicle.mutateAsync({
            id: row.id,
            payload: { side_photo_urls: urls, thumbnail_url: thumb },
          });
        }

        if (failedSides.length > 0) {
          const labels = failedSides.map((s) => VEHICLE_SIDE_LABELS[s]).join(', ');
          return {
            ok: true as const,
            id: row.id,
            photoNote: `Some photos were not saved (${labels}). You can add them later from vehicle details.`,
          };
        }

        return { ok: true as const, id: row.id };
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not save vehicle.';
        return { ok: false as const, error: { message } };
      }
    },
    [userId, vehicles.length, createVehicle, updateVehicle],
  );

  const updateVehicleFn = useCallback(
    async (id: ID, input: VehicleFormValues) => {
      const existing = vehicles.find((v) => v.id === id);
      if (!existing) {
        return { ok: false as const, error: { message: 'Vehicle not found.' } };
      }
      try {
        await updateVehicle.mutateAsync({
          id,
          payload: formToUpdatePayload(input, existing),
        });
        return { ok: true as const };
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not update vehicle.';
        return { ok: false as const, error: { message } };
      }
    },
    [vehicles, updateVehicle],
  );

  const deleteVehicleFn = useCallback(
    async (id: ID) => {
      if (!userId) {
        return { ok: false as const, error: { message: 'Not signed in.' } };
      }
      try {
        await deleteVehicle.mutateAsync({ id, userId });
        return { ok: true as const };
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not delete vehicle.';
        return { ok: false as const, error: { message } };
      }
    },
    [userId, deleteVehicle],
  );

  const setDefaultVehicle = useCallback(
    async (id: ID) => {
      const exists = vehicles.some((v) => v.id === id);
      if (!exists) {
        return { ok: false as const, error: { message: 'Vehicle not found.' } };
      }
      try {
        const others = vehicles.filter((v) => v.id !== id && v.is_default);
        await Promise.all(
          others.map((v) =>
            updateVehicle.mutateAsync({ id: v.id, payload: { is_default: false } }),
          ),
        );
        await updateVehicle.mutateAsync({ id, payload: { is_default: true } });
        return { ok: true as const };
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not set default.';
        return { ok: false as const, error: { message } };
      }
    },
    [vehicles, updateVehicle],
  );

  return useMemo(
    () => ({
      vehicles,
      isEmpty,
      isLoading,
      isFetching,
      addVehicle,
      updateVehicle: updateVehicleFn,
      deleteVehicle: deleteVehicleFn,
      setDefaultVehicle,
      getVehicleById,
    }),
    [
      vehicles,
      isEmpty,
      isLoading,
      isFetching,
      addVehicle,
      updateVehicleFn,
      deleteVehicleFn,
      setDefaultVehicle,
      getVehicleById,
    ],
  );
}
