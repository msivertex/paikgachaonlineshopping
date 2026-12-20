// Frontend-only publishable configuration for Paikgacha Online Shopping integrations.
// Only public/publishable client identifiers belong here — never any secret or service-role key.

const env = import.meta.env as Record<string, string | undefined>;

const rawSupabaseKey = (
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();
const resolvedSupabaseKey =
  rawSupabaseKey && !(rawSupabaseKey.startsWith('sb_publishable_') && rawSupabaseKey.length < 46)
    ? rawSupabaseKey
    : 'sb_publishable_JT0MbCWVytl7UwT22y7ziw_w-Nt6S21';

// Verified publishable EmailJS identifiers (intentionally hardcoded and independent of VITE_EMAILJS_* env vars
// so stale or mismatched environment variables in dev/preview/Vercel cannot override the live dashboard config).
export const VERIFIED_EMAILJS_CONFIG = {
  serviceId: 'service_z400kta',
  publicKey: 'DzSAA26DoYYhXlWdp',
  otpTemplateId: 'template_q8j6r21',
  orderConfirmationTemplateId: 'template_5wb7l39',
  otpValidMs: 5 * 60 * 1000, // Strictly 5 minutes
} as const;

export const INTEGRATION_CONFIG = {
  supabase: {
    url: (env.VITE_SUPABASE_URL || 'https://umsoapdjkwiyvgcwdugs.supabase.co').trim(),
    publishableKey: resolvedSupabaseKey,
    productsTable: 'products',
  },
  cloudinary: {
    cloudName: (env.VITE_CLOUDINARY_CLOUD_NAME || 'sv2luxpx').trim(),
    uploadPreset: (env.VITE_CLOUDINARY_UPLOAD_PRESET || 'paikgacha_products').trim(),
    folder: (env.VITE_CLOUDINARY_FOLDER || 'paikgacha/products').trim(),
  },
  emailjs: VERIFIED_EMAILJS_CONFIG,
} as const;
