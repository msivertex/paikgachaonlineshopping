import emailjs from '@emailjs/browser';
import { VERIFIED_EMAILJS_CONFIG } from '../config/integrations';

export const OTP_VALIDITY_MS = VERIFIED_EMAILJS_CONFIG.otpValidMs; // 5 minutes (300,000 ms)
const MAX_OTP_ATTEMPTS = 5;
const OTP_STORAGE_KEY = 'pos_password_reset_otp_store';
const LAST_EMAILJS_ERROR_KEY = 'pos_emailjs_last_error';

interface PendingOtpRecord {
  email: string;
  customerName: string;
  otpHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
}

export interface EmailJsErrorSnapshot {
  operation: 'otp' | 'order-confirmation';
  status: number | null;
  text: string;
  serviceId: string;
  templateId: string;
  at: string;
}

export class EmailJsSendError extends Error {
  status: number | null;
  emailjsText: string;
  operation: 'otp' | 'order-confirmation';

  constructor(
    message: string,
    options: {
      status: number | null;
      emailjsText: string;
      operation: 'otp' | 'order-confirmation';
    }
  ) {
    super(message);
    this.name = 'EmailJsSendError';
    this.status = options.status;
    this.emailjsText = options.emailjsText;
    this.operation = options.operation;
  }
}

const inMemoryOtpStore = new Map<string, PendingOtpRecord>();
let isEmailJsInitialized = false;
let lastEmailJsErrorInMemory: EmailJsErrorSnapshot | null = null;

export function maskEmailJsPublicKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return 'Not set';
  if (trimmed.length <= 8) return `${trimmed.slice(0, 2)}••••${trimmed.slice(-2)}`;
  return `${trimmed.slice(0, 4)}••••••••${trimmed.slice(-4)}`;
}

function ensureEmailJsInitialized(): void {
  if (isEmailJsInitialized) return;
  const { publicKey } = VERIFIED_EMAILJS_CONFIG;
  if (publicKey) {
    emailjs.init({ publicKey });
    isEmailJsInitialized = true;
  }
}

export function extractEmailJsErrorDetails(err: unknown): {
  status: number | null;
  text: string;
} {
  if (err instanceof EmailJsSendError) {
    return { status: err.status, text: err.emailjsText || err.message };
  }
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const status = typeof record.status === 'number' ? record.status : null;
    if (typeof record.text === 'string' && record.text.trim()) {
      return { status, text: record.text.trim() };
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return { status, text: record.message.trim() };
    }
  }
  if (typeof err === 'string' && err.trim()) {
    return { status: null, text: err.trim() };
  }
  return { status: null, text: 'Unknown EmailJS error' };
}

function formatActionableEmailJsMessage(
  status: number | null,
  text: string,
  operation: 'otp' | 'order-confirmation'
): string {
  const actionLabel = operation === 'otp' ? 'send OTP email' : 'send order confirmation email';
  const statusTag = status !== null ? `EmailJS HTTP ${status}` : 'EmailJS';
  const cleanText = text.replace(/\s+/g, ' ').trim().slice(0, 220);

  if (status === 412 || /gmail_api|invalid grant|insufficient authentication scopes/i.test(cleanText)) {
    return `Could not ${actionLabel} (${statusTag}: ${cleanText}). Please reconnect the Gmail service in EmailJS dashboard.`;
  }
  if (status === 403) {
    return `Could not ${actionLabel} (${statusTag}: ${cleanText}). Check EmailJS Account Security / allowed domains.`;
  }
  if (status === 422 || /recipient/i.test(cleanText)) {
    return `Could not ${actionLabel} (${statusTag}: ${cleanText}). Check the recipient email address and template To Email ({{email}}).`;
  }
  if (status === 429) {
    return `Too many email requests right now (${statusTag}). Please wait a moment and try again.`;
  }
  return `Could not ${actionLabel} (${statusTag}: ${cleanText}).`;
}

function recordLastEmailJsError(snapshot: EmailJsErrorSnapshot | null): void {
  lastEmailJsErrorInMemory = snapshot;
  try {
    if (snapshot) {
      sessionStorage.setItem(LAST_EMAILJS_ERROR_KEY, JSON.stringify(snapshot));
    } else {
      sessionStorage.removeItem(LAST_EMAILJS_ERROR_KEY);
    }
  } catch {
    // ignore restricted storage contexts
  }
}

export function getLastEmailJsError(): EmailJsErrorSnapshot | null {
  if (lastEmailJsErrorInMemory) return lastEmailJsErrorInMemory;
  try {
    const raw = sessionStorage.getItem(LAST_EMAILJS_ERROR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EmailJsErrorSnapshot;
    if (parsed && typeof parsed.text === 'string') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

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

  ensureEmailJsInitialized();

  const customerName =
    input.customerName?.trim() || normalizedEmail.split('@')[0] || 'Valued Customer';
  const otpCode = generateSecureSixDigitOtp();

  // Exact template variables expected by EmailJS One-Time Password template (To Email: {{email}})
  const templateParams = {
    email: normalizedEmail,
    customer_name: customerName,
    otp_code: otpCode,
  };

  const { serviceId, otpTemplateId, publicKey } = VERIFIED_EMAILJS_CONFIG;

  try {
    await emailjs.send(serviceId, otpTemplateId, templateParams, { publicKey });
    recordLastEmailJsError(null);
  } catch (err) {
    const { status, text } = extractEmailJsErrorDetails(err);
    const snapshot: EmailJsErrorSnapshot = {
      operation: 'otp',
      status,
      text,
      serviceId,
      templateId: otpTemplateId,
      at: new Date().toISOString(),
    };
    recordLastEmailJsError(snapshot);
    console.error('[EmailJS] OTP send failed:', {
      serviceId,
      templateId: otpTemplateId,
      maskedPublicKey: maskEmailJsPublicKey(publicKey),
      status,
      text,
    });
    throw new EmailJsSendError(formatActionableEmailJsMessage(status, text, 'otp'), {
      status,
      emailjsText: text,
      operation: 'otp',
    });
  }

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

  ensureEmailJsInitialized();

  const normalizedOrderId = input.orderId.startsWith('POS-')
    ? input.orderId
    : `POS-${input.orderId.replace(/^POS-?/i, '')}`;

  // Exact template variables expected by EmailJS Order Confirmation template
  const templateParams = {
    email: normalizedEmail,
    customer_name: input.customerName.trim() || 'Valued Customer',
    order_id: normalizedOrderId,
    order_total: `৳${Number(input.orderTotal || 0).toLocaleString('en-BD')}`,
    delivery_address: input.deliveryAddress.trim(),
  };

  const { serviceId, orderConfirmationTemplateId, publicKey } = VERIFIED_EMAILJS_CONFIG;

  try {
    await emailjs.send(serviceId, orderConfirmationTemplateId, templateParams, { publicKey });
    recordLastEmailJsError(null);
    return true;
  } catch (err) {
    const { status, text } = extractEmailJsErrorDetails(err);
    const snapshot: EmailJsErrorSnapshot = {
      operation: 'order-confirmation',
      status,
      text,
      serviceId,
      templateId: orderConfirmationTemplateId,
      at: new Date().toISOString(),
    };
    recordLastEmailJsError(snapshot);
    console.error('[EmailJS] Order confirmation send failed:', {
      serviceId,
      templateId: orderConfirmationTemplateId,
      maskedPublicKey: maskEmailJsPublicKey(publicKey),
      status,
      text,
    });
    throw new EmailJsSendError(
      formatActionableEmailJsMessage(status, text, 'order-confirmation'),
      {
        status,
        emailjsText: text,
        operation: 'order-confirmation',
      }
    );
  }
}

export interface EmailJsHealthStatus {
  connected: boolean;
  latencyMs: number;
  serviceId: string;
  otpTemplateId: string;
  orderTemplateId: string;
  maskedPublicKey: string;
  templatesConfigured: number;
  otpValidMinutes: number;
  probeStatus: number | null;
  probeText: string;
  lastSendError: EmailJsErrorSnapshot | null;
  detail: string;
}

/**
 * Verifies EmailJS configuration completeness and live API reachability.
 * Never sends test emails; prints only verified IDs and masked public key.
 */
export async function checkEmailJsHealth(): Promise<EmailJsHealthStatus> {
  const { serviceId, publicKey, otpTemplateId, orderConfirmationTemplateId, otpValidMs } =
    VERIFIED_EMAILJS_CONFIG;
  const maskedPublicKey = maskEmailJsPublicKey(publicKey);
  const otpValidMinutes = Math.round(otpValidMs / 60000);
  const templatesConfigured = [otpTemplateId, orderConfirmationTemplateId].filter(Boolean).length;
  const lastSendError = getLastEmailJsError();
  const started = performance.now();

  if (!serviceId || !publicKey || templatesConfigured < 2) {
    return {
      connected: false,
      latencyMs: 0,
      serviceId: serviceId || 'Not set',
      otpTemplateId: otpTemplateId || 'Not set',
      orderTemplateId: orderConfirmationTemplateId || 'Not set',
      maskedPublicKey,
      templatesConfigured,
      otpValidMinutes,
      probeStatus: null,
      probeText: 'Configuration incomplete',
      lastSendError,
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
    const rawBody = (await response.text().catch(() => '')).replace(/\s+/g, ' ').trim();
    const probeText = rawBody.slice(0, 120) || response.statusText || `HTTP ${response.status}`;

    // EmailJS API responds with 405 Method Not Allowed on GET when reachable and operational
    const reachable = response.status >= 200 && response.status < 500;

    console.info('[EmailJS Diagnostics] Active runtime config:', {
      serviceId,
      otpTemplateId,
      orderTemplateId: orderConfirmationTemplateId,
      maskedPublicKey,
      probeStatus: response.status,
      probeText,
    });

    if (!reachable) {
      return {
        connected: false,
        latencyMs,
        serviceId,
        otpTemplateId,
        orderTemplateId: orderConfirmationTemplateId,
        maskedPublicKey,
        templatesConfigured,
        otpValidMinutes,
        probeStatus: response.status,
        probeText,
        lastSendError,
        detail: `EmailJS API returned HTTP ${response.status} (${probeText}; service: ${serviceId}; OTP: ${otpTemplateId}; Order: ${orderConfirmationTemplateId}; key: ${maskedPublicKey}).`,
      };
    }

    const lastErrorSuffix = lastSendError
      ? ` · Last send error (${lastSendError.operation}): HTTP ${lastSendError.status ?? 'ERR'} — ${lastSendError.text}`
      : '';

    return {
      connected: true,
      latencyMs,
      serviceId,
      otpTemplateId,
      orderTemplateId: orderConfirmationTemplateId,
      maskedPublicKey,
      templatesConfigured,
      otpValidMinutes,
      probeStatus: response.status,
      probeText,
      lastSendError,
      detail: `Connected — EmailJS API live (probe HTTP ${response.status}: ${probeText}; service: ${serviceId}; OTP: ${otpTemplateId}; Order: ${orderConfirmationTemplateId}; key: ${maskedPublicKey}; ${otpValidMinutes}-min OTP)${lastErrorSuffix}`,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - started);
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      connected: false,
      latencyMs,
      serviceId,
      otpTemplateId,
      orderTemplateId: orderConfirmationTemplateId,
      maskedPublicKey,
      templatesConfigured,
      otpValidMinutes,
      probeStatus: null,
      probeText: message,
      lastSendError,
      detail: `Unable to reach EmailJS API: ${message} (service: ${serviceId}; OTP: ${otpTemplateId}; Order: ${orderConfirmationTemplateId}; key: ${maskedPublicKey})`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

