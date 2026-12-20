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
