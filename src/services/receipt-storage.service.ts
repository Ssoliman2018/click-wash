import type { ID } from '../types';
import { supabase } from '../lib/supabase';
import { env } from '../lib/env';

export type ReceiptStorageError = {
  message: string;
  code?: string;
};

/** Ready for Expo ImagePicker / DocumentPicker: pass `uri` (+ optional `name` / `mimeType`). */
export type ReceiptUploadFile =
  | {
      source: 'uri';
      /** `file://` or `content://` URIs from pickers or camera roll. */
      uri: string;
      name?: string;
      mimeType?: string;
    }
  | {
      source: 'bytes';
      data: ArrayBuffer | Uint8Array;
      name?: string;
      mimeType?: string;
    };

export type ReceiptUploadContext = {
  userId: ID;
  subscriptionPaymentId: ID;
};

export type ReceiptUploadSuccess = {
  bucket: string;
  /** Object path within the bucket (no leading slash). */
  path: string;
  contentType: string;
};

export type ReceiptUploadResult =
  | { ok: true; data: ReceiptUploadSuccess }
  | { ok: false; error: ReceiptStorageError };

export type ReceiptUrlAccess = 'public' | 'signed';

export type ReceiptResolvedUrl =
  | { ok: true; data: { url: string; access: ReceiptUrlAccess } }
  | { ok: false; error: ReceiptStorageError };

const DEFAULT_SIGNED_TTL_SEC = 3600;

function bucketName(): string | null {
  const name = env.EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET?.trim();
  return name.length > 0 ? name : null;
}

export function isReceiptStorageConfigured(): boolean {
  return bucketName() !== null;
}

function toError(message: string, code?: string): ReceiptStorageError {
  return { message, code };
}

function sanitizeFileSegment(name: string): string {
  const base = name.replace(/[/\\?%*:|"<>]/g, '-').slice(0, 120);
  return base.length > 0 ? base : 'receipt';
}

async function resolveUploadPayload(
  file: ReceiptUploadFile,
): Promise<{ body: Blob | ArrayBuffer | Uint8Array; contentType: string; fileLabel: string }> {
  if (file.source === 'bytes') {
    const contentType = file.mimeType?.trim() || 'application/octet-stream';
    const fileLabel = file.name?.trim() || 'receipt';
    return { body: file.data, contentType, fileLabel };
  }

  const res = await fetch(file.uri);
  if (!res.ok) {
    throw new Error(`Could not read file from uri (${res.status})`);
  }
  const blob = await res.blob();
  const contentType =
    file.mimeType?.trim() || res.headers.get('content-type') || 'application/octet-stream';
  const fileLabel = file.name?.trim() || 'receipt';
  return { body: blob, contentType, fileLabel };
}

function buildObjectPath(ctx: ReceiptUploadContext, fileLabel: string): string {
  const stamp = Date.now();
  const safeName = sanitizeFileSegment(fileLabel);
  return `receipts/${ctx.userId}/${ctx.subscriptionPaymentId}/${stamp}-${safeName}`;
}

/**
 * Uploads a receipt image/document to Supabase Storage.
 * For Expo, use `{ source: 'uri', uri, mimeType, name }` once a picker is wired.
 */
export async function uploadReceipt(
  file: ReceiptUploadFile,
  context: ReceiptUploadContext,
): Promise<ReceiptUploadResult> {
  const bucket = bucketName();
  if (!bucket) {
    return {
      ok: false,
      error: toError(
        'Receipt bucket not configured. Set EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET.',
        'storage_config',
      ),
    };
  }

  let payload: { body: Blob | ArrayBuffer | Uint8Array; contentType: string; fileLabel: string };
  try {
    payload = await resolveUploadPayload(file);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to read upload file';
    return { ok: false, error: toError(message, 'read_failed') };
  }

  const path = buildObjectPath(context, payload.fileLabel);
  const { data, error } = await supabase.storage.from(bucket).upload(path, payload.body, {
    contentType: payload.contentType,
    upsert: false,
    cacheControl: '3600',
  });

  if (error) {
    return {
      ok: false,
      error: toError(error.message || 'Upload failed', error.name),
    };
  }

  if (!data?.path) {
    return { ok: false, error: toError('Upload succeeded but no path returned', 'storage') };
  }

  return {
    ok: true,
    data: {
      bucket,
      path: data.path,
      contentType: payload.contentType,
    },
  };
}

/**
 * Resolves a stored object path to a URL clients can open.
 * Prefer `signed` for private buckets; use `public` only if the bucket is world-readable.
 */
export async function getPublicOrSignedUrl(
  path: string,
  options?: {
    access?: ReceiptUrlAccess;
    /** Seconds; used when `access` is `signed` (default 3600). */
    expiresIn?: number;
  },
): Promise<ReceiptResolvedUrl> {
  const bucket = bucketName();
  if (!bucket) {
    return {
      ok: false,
      error: toError(
        'Receipt bucket not configured. Set EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET.',
        'storage_config',
      ),
    };
  }

  const access = options?.access ?? 'signed';
  const normalizedPath = path.replace(/^\//, '');

  if (access === 'public') {
    const { data } = supabase.storage.from(bucket).getPublicUrl(normalizedPath);
    if (!data?.publicUrl) {
      return { ok: false, error: toError('Could not build public URL', 'storage') };
    }
    return { ok: true, data: { url: data.publicUrl, access: 'public' } };
  }

  const expiresIn = options?.expiresIn ?? DEFAULT_SIGNED_TTL_SEC;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(normalizedPath, expiresIn);

  if (error || !data?.signedUrl) {
    return {
      ok: false,
      error: toError(error?.message || 'Could not create signed URL', error?.name),
    };
  }

  return { ok: true, data: { url: data.signedUrl, access: 'signed' } };
}
