import type { ID, VehicleSide } from '../types';
import { env } from '../lib/env';
import { supabase } from '../lib/supabase';

export type VehiclePhotoError = {
  message: string;
  code?: string;
};

function bucketName(): string | null {
  const name = env.EXPO_PUBLIC_SUPABASE_VEHICLE_BUCKET?.trim();
  return name.length > 0 ? name : null;
}

export function isVehiclePhotoStorageConfigured(): boolean {
  return bucketName() !== null;
}

function toError(message: string, code?: string): VehiclePhotoError {
  return { message, code };
}

function sanitizeFileSegment(name: string): string {
  const base = name.replace(/[/\\?%*:|"<>]/g, '-').slice(0, 120);
  return base.length > 0 ? base : 'photo';
}

export type VehicleImageUploadFile = {
  uri: string;
  mimeType?: string;
  name?: string;
};

export type VehicleImageUploadResult =
  | { ok: true; publicUrl: string; path: string }
  | { ok: false; error: VehiclePhotoError };

/**
 * Uploads under `vehicles/{userId}/{vehicleId}/{side}-…` (must match storage RLS).
 * Returns a **public** URL for `side_photo_urls` / `thumbnail_url`.
 */
export async function uploadVehicleSideImage(params: {
  userId: ID;
  vehicleId: ID;
  side: VehicleSide;
  file: VehicleImageUploadFile;
}): Promise<VehicleImageUploadResult> {
  const bucket = bucketName();
  if (!bucket) {
    return {
      ok: false,
      error: toError(
        'Vehicle photo bucket not configured. Set EXPO_PUBLIC_SUPABASE_VEHICLE_BUCKET.',
        'storage_config',
      ),
    };
  }

  let body: Blob;
  let contentType: string;
  let fileLabel: string;
  try {
    const res = await fetch(params.file.uri);
    if (!res.ok) {
      return { ok: false, error: toError(`Could not read image (${res.status})`, 'read_failed') };
    }
    const blob = await res.blob();
    contentType =
      params.file.mimeType?.trim() ||
      res.headers.get('content-type') ||
      'image/jpeg';
    fileLabel = params.file.name?.trim() || `${params.side}.jpg`;
    body = blob;
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to read image';
    return { ok: false, error: toError(message, 'read_failed') };
  }

  const stamp = Date.now();
  const safeName = sanitizeFileSegment(fileLabel);
  const path = `vehicles/${params.userId}/${params.vehicleId}/${params.side}-${stamp}-${safeName}`;

  const { data, error } = await supabase.storage.from(bucket).upload(path, body, {
    contentType,
    upsert: false,
    cacheControl: '86400',
  });

  if (error) {
    return { ok: false, error: toError(error.message || 'Upload failed', error.name) };
  }
  if (!data?.path) {
    return { ok: false, error: toError('Upload succeeded but no path returned', 'storage') };
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  if (!urlData?.publicUrl) {
    return { ok: false, error: toError('Could not build public URL', 'storage') };
  }

  return { ok: true, publicUrl: urlData.publicUrl, path: data.path };
}
