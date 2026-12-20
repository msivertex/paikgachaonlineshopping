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
  emailjs: {
    serviceId: (env.VITE_EMAILJS_SERVICE_ID || 'service_z400kta').trim(),
    publicKey: (env.VITE_EMAILJS_PUBLIC_KEY || 'DzSAA26DoYYhXIWdp').trim(),
    otpTemplateId: (env.VITE_EMAILJS_OTP_TEMPLATE_ID || 'template_q8j6r21').trim(),
    orderConfirmationTemplateId: (
      env.VITE_EMAILJS_ORDER_TEMPLATE_ID || 'template_5wb7l39'
    ).trim(),
    otpValidMs: 5 * 60 * 1000, // Strictly 5 minutes
  },
} as const;
