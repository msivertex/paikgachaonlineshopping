import { INTEGRATION_CONFIG } from '../config/integrations';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  deleteToken?: string;
}

/**
 * Uploads an image file directly to Cloudinary using unsigned preset `paikgacha_products`
 * into folder `paikgacha/products` under cloud `sv2luxpx`.
 */
export async function uploadProductImageToCloudinary(
  file: File
): Promise<CloudinaryUploadResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Please upload a valid image file (JPG, PNG, WEBP, GIF, or AVIF).');
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must be under 10 MB.');
  }

  const { cloudName, uploadPreset, folder } = INTEGRATION_CONFIG.cloudinary;
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', folder);

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      (payload && typeof payload.error?.message === 'string' && payload.error.message) ||
      `Cloudinary upload failed (HTTP ${response.status}).`;
    throw new Error(message);
  }

  const secureUrl = typeof payload.secure_url === 'string' ? payload.secure_url.trim() : '';
  if (!secureUrl.startsWith('https://res.cloudinary.com/')) {
    throw new Error('Unexpected image URL returned by Cloudinary.');
  }

  return {
    secureUrl,
    publicId: typeof payload.public_id === 'string' ? payload.public_id : '',
    deleteToken: typeof payload.delete_token === 'string' ? payload.delete_token : undefined,
  };
}

/**
 * Optional best-effort cleanup when a newly uploaded unsigned image has a short-lived delete_token.
 * Always non-blocking so removing an image from a product gallery succeeds immediately.
 */
export async function deleteCloudinaryImageByToken(deleteToken?: string): Promise<void> {
  if (!deleteToken) return;
  try {
    const { cloudName } = INTEGRATION_CONFIG.cloudinary;
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/delete_by_token`;
    const body = new URLSearchParams({ token: deleteToken });
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
  } catch {
    // Non-blocking: token may be disabled on the preset or expired after 10 minutes
  }
}

export interface CloudinaryHealthStatus {
  connected: boolean;
  latencyMs: number;
  cloudName: string;
  uploadPreset: string;
  folder: string;
  detail: string;
}

/**
 * Verifies Cloudinary unsigned upload endpoint reachability and non-secret config.
 * Never uploads dummy files or exposes secret keys.
 */
export async function checkCloudinaryHealth(): Promise<CloudinaryHealthStatus> {
  const { cloudName, uploadPreset, folder } = INTEGRATION_CONFIG.cloudinary;
  const started = performance.now();

  if (!cloudName || !uploadPreset) {
    return {
      connected: false,
      latencyMs: 0,
      cloudName: cloudName || 'Not set',
      uploadPreset: uploadPreset || 'Not set',
      folder: folder || 'Not set',
      detail: 'Cloudinary cloud name or unsigned upload preset is missing.',
    };
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(endpoint, {
      method: 'HEAD',
      mode: 'cors',
      signal: controller.signal,
    });
    const latencyMs = Math.round(performance.now() - started);
    // Cloudinary responds 400 (missing file) or 200/405 for a valid cloud upload endpoint
    const reachable =
      response.status === 200 || response.status === 400 || response.status === 405;

    if (!reachable) {
      return {
        connected: false,
        latencyMs,
        cloudName,
        uploadPreset,
        folder,
        detail: `Cloudinary endpoint returned HTTP ${response.status} for cloud "${cloudName}".`,
      };
    }

    return {
      connected: true,
      latencyMs,
      cloudName,
      uploadPreset,
      folder,
      detail: `Connected — unsigned upload endpoint ready (cloud: ${cloudName}, preset: ${uploadPreset}, folder: ${folder})`,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - started);
    return {
      connected: false,
      latencyMs,
      cloudName,
      uploadPreset,
      folder,
      detail:
        err instanceof Error
          ? `Unable to reach Cloudinary upload API: ${err.message}`
          : 'Unable to reach Cloudinary upload API.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

