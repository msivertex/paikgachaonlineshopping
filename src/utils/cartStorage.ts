import { CartItem, Product } from '../types';
import { PRODUCTS } from '../data/products';
import { getOptionPrice } from './pricing';

const CART_STORAGE_KEY = 'pos_cart_items';
const WINDOW_NAME_PREFIX = '__POS_CART_V1__:';

interface SerializedCartItem {
  productId: string;
  quantity: number;
  selectedOption?: string;
  unitPrice?: number;
}

function hydrateCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];

  const hydrated: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;

    const productId =
      typeof record.productId === 'string'
        ? record.productId
        : record.product && typeof (record.product as Product).id === 'string'
        ? (record.product as Product).id
        : null;

    if (!productId) continue;

    // Prefer fresh catalog product so images & metadata stay up to date
    const product =
      PRODUCTS.find((p) => p.id === productId) ||
      (record.product && typeof record.product === 'object' ? (record.product as Product) : undefined);

    if (!product) continue;

    const qty = typeof record.quantity === 'number' && Number.isFinite(record.quantity)
      ? Math.max(1, Math.floor(record.quantity))
      : 1;

    const selectedOption =
      typeof record.selectedOption === 'string' && record.selectedOption.trim()
        ? record.selectedOption
        : product.weightOrSizeOptions?.[0];

    const unitPrice = getOptionPrice(product, selectedOption);

    hydrated.push({
      product,
      quantity: qty,
      selectedOption,
      unitPrice,
    });
  }

  return hydrated;
}

function readRawCartString(): string | null {
  try {
    const fromLocal = window.localStorage.getItem(CART_STORAGE_KEY);
    if (fromLocal !== null) return fromLocal;
  } catch {
    // localStorage may be restricted in sandboxed contexts
  }

  try {
    const fromSession = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (fromSession !== null) return fromSession;
  } catch {
    // sessionStorage unavailable
  }

  try {
    if (typeof window.name === 'string' && window.name.startsWith(WINDOW_NAME_PREFIX)) {
      return window.name.slice(WINDOW_NAME_PREFIX.length);
    }
  } catch {
    // ignore
  }

  return null;
}

export function loadCartItems(): CartItem[] {
  if (typeof window === 'undefined') return [];
  const raw = readRawCartString();
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return hydrateCartItems(parsed);
  } catch {
    return [];
  }
}

export function saveCartItems(items: CartItem[]): void {
  if (typeof window === 'undefined') return;

  const compact: SerializedCartItem[] = items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
    selectedOption: item.selectedOption || item.product.weightOrSizeOptions?.[0],
    unitPrice: item.unitPrice ?? getOptionPrice(item.product, item.selectedOption),
  }));

  const serialized = JSON.stringify(compact);

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch {
    // ignore if storage quota or iframe policy blocks localStorage
  }

  try {
    window.sessionStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch {
    // ignore
  }

  try {
    window.name = compact.length > 0 ? `${WINDOW_NAME_PREFIX}${serialized}` : '';
  } catch {
    // ignore
  }
}
