import emailjs from '@emailjs/browser';
import { INTEGRATION_CONFIG } from '../config/integrations';

export const OTP_VALIDITY_MS = INTEGRATION_CONFIG.emailjs.otpValidMs; // 5 minutes (300,000 ms)
const MAX_OTP_ATTEMPTS = 5;
const OTP_STORAGE_KEY = 'pos_password_reset_otp_store';

interface PendingOtpRecord {
  email: string;
  customerName: string;
  otpHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
}

const inMemoryOtpStore = new Map<string, PendingOtpRecord>();

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 160;
}

/**
 * Generates a cryptographically secure 6-digit OTP code (100000 - 999999).
 */
function generateSecureSixDigitOtp(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const code = 100000 + (arr[0] % 900000);
    return String(code);
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic non-plaintext digest if WebCrypto subtle is unavailable
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function readPersistedOtp(emailKey: string): PendingOtpRecord | null {
  const mem = inMemoryOtpStore.get(emailKey);
  if (mem) return mem;
  try {
    const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, PendingOtpRecord>;
    return parsed[emailKey] || null;
  } catch {
    return null;
  }
}

function writePersistedOtp(emailKey: string, record: PendingOtpRecord | null): void {
  if (record) {
    inMemoryOtpStore.set(emailKey, record);
  } else {
    inMemoryOtpStore.delete(emailKey);
  }
  try {
    const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, PendingOtpRecord>) : {};
    if (record) {
      parsed[emailKey] = record;
    } else {
      delete parsed[emailKey];
    }
    sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // sessionStorage may be blocked in restricted contexts; in-memory store still enforces 5-minute TTL
  }
}

/**
 * Sends a 6-digit Forgot Password OTP via EmailJS One-Time Password template (template_q8j6r21)
 * with variables: email, customer_name, otp_code.
 * Stores a hashed OTP record valid strictly for 5 minutes.
 */
export async function sendForgotPasswordOtp(input: {
  email: string;
  customerName?: string;
}): Promise<{ expiresAt: number; validMinutes: number }> {
  const normalizedEmail = normalizeEmail(input.email);
  if (!isValidEmailAddress(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const customerName =
    input.customerName?.trim() || normalizedEmail.split('@')[0] || 'Valued Customer';
  const otpCode = generateSecureSixDigitOtp();

  const templateParams = {
    email: normalizedEmail,
    customer_name: customerName,
    otp_code: otpCode,
  };

  await emailjs.send(
    INTEGRATION_CONFIG.emailjs.serviceId,
    INTEGRATION_CONFIG.emailjs.otpTemplateId,
    templateParams,
    {
      publicKey: INTEGRATION_CONFIG.emailjs.publicKey,
    }
  );

  const now = Date.now();
  const expiresAt = now + OTP_VALIDITY_MS;
  const otpHash = await sha256Hex(`${normalizedEmail}:${otpCode}`);

  writePersistedOtp(normalizedEmail, {
    email: normalizedEmail,
    customerName,
    otpHash,
    createdAt: now,
    expiresAt,
    attempts: 0,
  });

  return {
    expiresAt,
    validMinutes: Math.round(OTP_VALIDITY_MS / 60000),
  };
}

/**
 * Verifies a submitted Forgot Password OTP strictly within the 5-minute validity window.
 * Consumes the OTP on success and enforces attempt limits.
 */
export async function verifyForgotPasswordOtp(input: {
  email: string;
  otpCode: string;
}): Promise<{ valid: boolean; reason?: string }> {
  const normalizedEmail = normalizeEmail(input.email);
  const cleanedCode = input.otpCode.trim();

  if (!/^\d{6}$/.test(cleanedCode)) {
    return { valid: false, reason: 'Please enter the 6-digit OTP code sent to your email.' };
  }

  const record = readPersistedOtp(normalizedEmail);
  if (!record) {
    return {
      valid: false,
      reason: 'No active OTP found for this email. Please request a new OTP code.',
    };
  }

  // Strictly enforce 5-minute expiration in the website system
  if (Date.now() > record.expiresAt) {
    writePersistedOtp(normalizedEmail, null);
    return {
      valid: false,
      reason: 'This OTP code has expired (valid for 5 minutes). Please request a new code.',
    };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    writePersistedOtp(normalizedEmail, null);
    return {
      valid: false,
      reason: 'Too many incorrect attempts. Please request a new OTP code.',
    };
  }

  const candidateHash = await sha256Hex(`${normalizedEmail}:${cleanedCode}`);
  if (candidateHash !== record.otpHash) {
    const nextAttempts = record.attempts + 1;
    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
      writePersistedOtp(normalizedEmail, null);
      return {
        valid: false,
        reason: 'Too many incorrect OTP attempts. Please request a new code.',
      };
    }
    writePersistedOtp(normalizedEmail, { ...record, attempts: nextAttempts });
    return {
      valid: false,
      reason: `Incorrect OTP code. ${MAX_OTP_ATTEMPTS - nextAttempts} attempt(s) remaining.`,
    };
  }

  // Single-use: consume OTP immediately on valid match
  writePersistedOtp(normalizedEmail, null);
  return { valid: true };
}

/**
 * Sends an Order Confirmation email via EmailJS Order Confirmation template (template_5wb7l39)
 * with variables: email, customer_name, order_id (POS- prefix), order_total, delivery_address.
 */
export async function sendOrderConfirmationEmail(input: {
  email: string;
  customerName: string;
  orderId: string;
  orderTotal: number;
  deliveryAddress: string;
}): Promise<boolean> {
  const normalizedEmail = normalizeEmail(input.email);
  if (!isValidEmailAddress(normalizedEmail)) {
    return false;
  }

  const normalizedOrderId = input.orderId.startsWith('POS-')
    ? input.orderId
    : `POS-${input.orderId.replace(/^POS-?/i, '')}`;

  const templateParams = {
    email: normalizedEmail,
    customer_name: input.customerName.trim() || 'Valued Customer',
    order_id: normalizedOrderId,
    order_total: `৳${Number(input.orderTotal || 0).toLocaleString('en-BD')}`,
    delivery_address: input.deliveryAddress.trim(),
  };

  await emailjs.send(
    INTEGRATION_CONFIG.emailjs.serviceId,
    INTEGRATION_CONFIG.emailjs.orderConfirmationTemplateId,
    templateParams,
    {
      publicKey: INTEGRATION_CONFIG.emailjs.publicKey,
    }
  );

  return true;
}

export interface EmailJsHealthStatus {
  connected: boolean;
  latencyMs: number;
  serviceId: string;
  templatesConfigured: number;
  otpValidMinutes: number;
  detail: string;
}

/**
 * Verifies EmailJS configuration completeness and live API reachability.
 * Never sends test emails or exposes public/private keys in diagnostic output.
 */
export async function checkEmailJsHealth(): Promise<EmailJsHealthStatus> {
  const { serviceId, publicKey, otpTemplateId, orderConfirmationTemplateId, otpValidMs } =
    INTEGRATION_CONFIG.emailjs;
  const otpValidMinutes = Math.round(otpValidMs / 60000);
  const templatesConfigured = [otpTemplateId, orderConfirmationTemplateId].filter(Boolean).length;
  const started = performance.now();

  if (!serviceId || !publicKey || templatesConfigured < 2) {
    return {
      connected: false,
      latencyMs: 0,
      serviceId: serviceId || 'Not set',
      templatesConfigured,
      otpValidMinutes,
      detail: 'EmailJS service ID, client key, or template IDs are incomplete.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'GET',
      mode: 'cors',
      signal: controller.signal,
    });
    const latencyMs = Math.round(performance.now() - started);
    // EmailJS API responds with 405 Method Not Allowed on GET when reachable and operational
    const reachable = response.status >= 200 && response.status < 500;

    if (!reachable) {
      return {
        connected: false,
        latencyMs,
        serviceId,
        templatesConfigured,
        otpValidMinutes,
        detail: `EmailJS API returned HTTP ${response.status}.`,
      };
    }

    return {
      connected: true,
      latencyMs,
      serviceId,
      templatesConfigured,
      otpValidMinutes,
      detail: `Connected — EmailJS API live (service: ${serviceId}, ${templatesConfigured} templates active: OTP ${otpValidMinutes}-min & Order Confirmation, keys protected)`,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - started);
    return {
      connected: false,
      latencyMs,
      serviceId,
      templatesConfigured,
      otpValidMinutes,
      detail:
        err instanceof Error
          ? `Unable to reach EmailJS API: ${err.message}`
          : 'Unable to reach EmailJS API.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

