import { Product } from '../types';
import { computePopularityScore, isProductInStock } from './catalogSearchFilter';

const DEFAULT_LIVE_ORIGIN = 'https://paikgachaonlineshopping.vercel.app';

export interface ProductSharePayload {
  url: string;
  text: string;
  whatsappUrl: string;
  facebookUrl: string;
}

/**
 * Selects real related products from the same category (excluding the current product),
 * ranked by real stock availability, popularity, and ratings. Zero fake products or ratings.
 */
export function getRelatedProducts(
  currentProduct: Product,
  allProducts: Product[],
  maxCount: number = 6
): Product[] {
  if (!currentProduct || !Array.isArray(allProducts) || allProducts.length === 0) {
    return [];
  }

  return allProducts
    .filter(
      (candidate) =>
        candidate.id !== currentProduct.id && candidate.category === currentProduct.category
    )
    .sort((a, b) => {
      const stockDiff = (isProductInStock(b) ? 1 : 0) - (isProductInStock(a) ? 1 : 0);
      if (stockDiff !== 0) return stockDiff;
      return computePopularityScore(b) - computePopularityScore(a);
    })
    .slice(0, maxCount);
}

/**
 * Builds a clean root-level deep link URL (`https://<origin>/?product=<id>`)
 * that opens this product directly on load.
 */
export function buildProductShareUrl(productId: string, baseOrigin?: string): string {
  const origin =
    baseOrigin ||
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : DEFAULT_LIVE_ORIGIN);
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?product=${encodeURIComponent(productId)}`;
}

/**
 * Parses a `?product=<id>` deep-link parameter from URL search (or hash fallback).
 */
export function parseProductIdFromUrl(search?: string, hash?: string): string | null {
  const rawSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
      ? window.location.search
      : '';
  const rawHash =
    hash !== undefined
      ? hash
      : typeof window !== 'undefined'
      ? window.location.hash
      : '';

  if (rawSearch) {
    try {
      const params = new URLSearchParams(rawSearch);
      const id = params.get('product')?.trim();
      if (id) return id;
    } catch {
      // ignore malformed query strings
    }
  }

  if (rawHash && rawHash.includes('product=')) {
    const queryPart = rawHash.slice(rawHash.indexOf('?') + 1);
    if (queryPart) {
      try {
        const params = new URLSearchParams(queryPart);
        const id = params.get('product')?.trim();
        if (id) return id;
      } catch {
        // ignore malformed hash query strings
      }
    }
  }

  return null;
}

/**
 * Builds ready-to-use Copy Link, WhatsApp, and Facebook share links with real product name + price + deep link.
 */
export function buildProductSharePayload(
  product: Product,
  activePrice: number,
  baseOrigin?: string
): ProductSharePayload {
  const url = buildProductShareUrl(product.id, baseOrigin);
  const priceText = `৳${activePrice.toLocaleString('en-BD')}`;
  const titleLine = product.banglaTitle
    ? `${product.title} (${product.banglaTitle})`
    : product.title;
  const quote = `${titleLine} — ${priceText} | Paikgacha Online Shopping`;
  const text = `${quote}\n${url}`;

  return {
    url,
    text,
    whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
    facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      url
    )}&quote=${encodeURIComponent(quote)}`,
  };
}

/**
 * Copies text to clipboard using Clipboard API with a hidden textarea fallback for sandboxed frames.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
