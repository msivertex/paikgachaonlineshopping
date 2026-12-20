import { supabase } from '../lib/supabaseClient';
import { INTEGRATION_CONFIG } from '../config/integrations';
import { Category, Product } from '../types';

export interface SupabaseProductRow {
  id: string;
  title: string;
  bangla_title: string | null;
  category: string;
  price: number;
  original_price: number | null;
  unit: string | null;
  image: string | null;
  gallery: string[] | null;
  video_url: string | null;
  description: string | null;
  stock_count: number | null;
  features: string[] | null;
  origin: string | null;
  shelf_life: string | null;
  packaging: string | null;
  shipping_specs: string | null;
  feature_badge: string | null;
  is_featured: boolean | null;
  is_best_seller: boolean | null;
  is_trending: boolean | null;
  data: Record<string, unknown> | null;
}

const PRODUCT_COLUMNS = [
  'id',
  'title',
  'bangla_title',
  'category',
  'price',
  'original_price',
  'unit',
  'image',
  'gallery',
  'video_url',
  'description',
  'stock_count',
  'features',
  'origin',
  'shelf_life',
  'packaging',
  'shipping_specs',
  'feature_badge',
  'is_featured',
  'is_best_seller',
  'is_trending',
  'data',
].join(',');

/**
 * Validates that a URL or relative path is safe for img/video rendering (blocks javascript: and data:).
 */
export function isSafeAssetUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
}

function sanitizeGalleryArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const deduped: string[] = [];
  for (const item of value) {
    if (isSafeAssetUrl(item)) {
      const normalized = item.trim();
      if (!deduped.includes(normalized)) {
        deduped.push(normalized);
      }
    }
  }
  return deduped;
}

export function productToSupabaseRow(product: Product): SupabaseProductRow {
  const safeImage = isSafeAssetUrl(product.image) ? product.image.trim() : '';
  const galleryList = sanitizeGalleryArray(
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : safeImage
      ? [safeImage]
      : []
  );
  if (safeImage && !galleryList.includes(safeImage)) {
    galleryList.unshift(safeImage);
  }

  return {
    id: product.id,
    title: product.title,
    bangla_title: product.banglaTitle || product.title,
    category: String(product.category),
    price: Number(product.price) || 0,
    original_price:
      typeof product.originalPrice === 'number' && product.originalPrice > 0
        ? product.originalPrice
        : null,
    unit: product.unit || 'Standard Pack',
    image: safeImage || galleryList[0] || '',
    gallery: galleryList,
    video_url: product.videoUrl && isSafeAssetUrl(product.videoUrl) ? product.videoUrl.trim() : null,
    description: product.description || '',
    stock_count: Math.max(0, Math.floor(Number(product.stockCount) || 0)),
    features: Array.isArray(product.features) ? product.features : [],
    origin: product.origin || 'Paikgacha, Khulna',
    shelf_life: product.shelfLife || '6 Months',
    packaging: product.packaging || 'Sealed Food-Grade Pack',
    shipping_specs: product.shippingSpecs || 'Paikgacha ৳40 • Khulna Regional ৳80',
    feature_badge: product.featureBadge || null,
    is_featured: Boolean(product.isFeatured),
    is_best_seller: Boolean(product.isBestSeller),
    is_trending: Boolean(product.isTrending),
    data: {
      categoryName: product.categoryName,
      rating: product.rating,
      reviewsCount: product.reviewsCount,
      weightOrSizeOptions: product.weightOrSizeOptions || [],
      featurePills: product.featurePills || [],
      inStock: product.inStock,
    },
  };
}

export function supabaseRowToProduct(
  row: SupabaseProductRow,
  categoryNameById: Map<string, string>,
  fallbackImageByCategory: Map<string, string>,
  fallbackProductById: Map<string, Product>
): Product {
  const extra = row.data && typeof row.data === 'object' ? row.data : {};
  const fallbackProd = fallbackProductById.get(row.id);

  const resolvedCategory = row.category || fallbackProd?.category || 'sundarbans-honey';
  const resolvedCategoryName =
    categoryNameById.get(resolvedCategory) ||
    (typeof extra.categoryName === 'string' && extra.categoryName) ||
    fallbackProd?.categoryName ||
    resolvedCategory;

  const resolvedPrice =
    typeof row.price === 'number' && !Number.isNaN(row.price)
      ? row.price
      : fallbackProd?.price ?? 0;

  const resolvedOriginalPrice =
    typeof row.original_price === 'number' && row.original_price > 0
      ? row.original_price
      : undefined;

  const resolvedStock =
    typeof row.stock_count === 'number' && !Number.isNaN(row.stock_count)
      ? Math.max(0, Math.floor(row.stock_count))
      : fallbackProd?.stockCount ?? 0;

  const safeGallery = sanitizeGalleryArray(row.gallery);
  const rawRowImage = isSafeAssetUrl(row.image) ? row.image.trim() : '';
  const resolvedImage =
    rawRowImage ||
    safeGallery[0] ||
    fallbackProd?.image ||
    fallbackImageByCategory.get(resolvedCategory) ||
    '';

  const normalizedGallery =
    safeGallery.length > 0
      ? resolvedImage && !safeGallery.includes(resolvedImage)
        ? [resolvedImage, ...safeGallery]
        : safeGallery
      : resolvedImage
      ? [resolvedImage]
      : [];

  const resolvedUnit = row.unit?.trim() || fallbackProd?.unit || 'Standard Pack';
  const weightOptions = sanitizeStringArray(extra.weightOrSizeOptions);
  const featurePills = sanitizeStringArray(extra.featurePills);
  const features = sanitizeStringArray(row.features);

  return {
    id: row.id,
    title: row.title || fallbackProd?.title || 'Coastal Specialty',
    banglaTitle: row.bangla_title || fallbackProd?.banglaTitle || row.title || '',
    category: resolvedCategory,
    categoryName: resolvedCategoryName,
    price: resolvedPrice,
    originalPrice: resolvedOriginalPrice,
    rating:
      typeof extra.rating === 'number' && !Number.isNaN(extra.rating)
        ? extra.rating
        : fallbackProd?.rating ?? 5.0,
    reviewsCount:
      typeof extra.reviewsCount === 'number' && !Number.isNaN(extra.reviewsCount)
        ? extra.reviewsCount
        : fallbackProd?.reviewsCount ?? 0,
    image: resolvedImage,
    gallery: normalizedGallery,
    videoUrl: isSafeAssetUrl(row.video_url) ? row.video_url.trim() : fallbackProd?.videoUrl,
    unit: resolvedUnit,
    inStock:
      typeof extra.inStock === 'boolean' ? extra.inStock && resolvedStock > 0 : resolvedStock > 0,
    stockCount: resolvedStock,
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_best_seller),
    isTrending: Boolean(row.is_trending),
    description: row.description || fallbackProd?.description || '',
    features:
      features.length > 0
        ? features
        : fallbackProd?.features || ['100% Authentic Coastal Origin'],
    weightOrSizeOptions:
      weightOptions.length > 0
        ? weightOptions
        : fallbackProd?.weightOrSizeOptions || [`${resolvedUnit} (৳${resolvedPrice})`],
    featureBadge: row.feature_badge || fallbackProd?.featureBadge,
    featurePills: featurePills.length > 0 ? featurePills : fallbackProd?.featurePills,
    origin: row.origin || fallbackProd?.origin || 'Paikgacha, Khulna',
    shelfLife: row.shelf_life || fallbackProd?.shelfLife || '6 Months',
    packaging: row.packaging || fallbackProd?.packaging || 'Sealed Food-Grade Pack',
    shippingSpecs:
      row.shipping_specs ||
      fallbackProd?.shippingSpecs ||
      'Paikgacha ৳40 • Khulna Regional ৳80',
  };
}

/**
 * Seeds the existing catalog products into Supabase public.products in batches when the table is empty.
 */
export async function seedProductsToSupabase(products: Product[]): Promise<boolean> {
  if (products.length === 0) return false;
  const rows = products.map(productToSupabaseRow);
  const batchSize = 25;

  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    const { error } = await supabase
      .from(INTEGRATION_CONFIG.supabase.productsTable)
      .upsert(chunk, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase product seed batch failed:', error.message);
      return false;
    }
  }
  return true;
}

/**
 * Loads products from Supabase public.products.
 * Seeds existing catalog products if the table is empty.
 * Returns null if Supabase is unavailable or cannot be read so caller falls back cleanly.
 */
export async function fetchProductsFromSupabase(
  categories: Category[],
  fallbackProducts: Product[]
): Promise<{ products: Product[]; seeded: boolean } | null> {
  const categoryNameById = new Map(categories.map((c) => [String(c.id), c.name]));
  const fallbackImageByCategory = new Map(categories.map((c) => [String(c.id), c.image]));
  const fallbackProductById = new Map(fallbackProducts.map((p) => [p.id, p]));

  try {
    const { data, error } = await supabase
      .from(INTEGRATION_CONFIG.supabase.productsTable)
      .select(PRODUCT_COLUMNS)
      .limit(500);

    if (error) {
      console.warn('Supabase products query failed; using local fallback:', error.message);
      return null;
    }

    const rows = (data as unknown as SupabaseProductRow[] | null) || [];

    if (rows.length === 0) {
      // Table exists and is empty — seed existing 75 products
      const seededOk = await seedProductsToSupabase(fallbackProducts);
      if (seededOk) {
        const recheck = await supabase
          .from(INTEGRATION_CONFIG.supabase.productsTable)
          .select(PRODUCT_COLUMNS)
          .limit(500);

        if (!recheck.error && Array.isArray(recheck.data) && recheck.data.length > 0) {
          const seededRows = recheck.data as unknown as SupabaseProductRow[];
          return {
            products: seededRows.map((row) =>
              supabaseRowToProduct(
                row,
                categoryNameById,
                fallbackImageByCategory,
                fallbackProductById
              )
            ),
            seeded: true,
          };
        }
      }
      // If table remained empty or seed was blocked by RLS, fall back gracefully
      return null;
    }

    // Preserve default catalog order for seeded items while placing newly added admin items cleanly
    const defaultIndexMap = new Map(fallbackProducts.map((p, idx) => [p.id, idx]));
    const mapped = rows.map((row) =>
      supabaseRowToProduct(row, categoryNameById, fallbackImageByCategory, fallbackProductById)
    );

    mapped.sort((a, b) => {
      const aIdx = defaultIndexMap.get(a.id);
      const bIdx = defaultIndexMap.get(b.id);
      if (aIdx === undefined && bIdx === undefined) return a.title.localeCompare(b.title);
      if (aIdx === undefined) return -1; // Custom admin-added products appear first
      if (bIdx === undefined) return 1;
      return aIdx - bIdx;
    });

    return { products: mapped, seeded: false };
  } catch (err) {
    console.warn('Supabase unreachable; using local catalog fallback.', err);
    return null;
  }
}

/**
 * Admin add/edit write directly to Supabase public.products.
 */
export async function upsertProductToSupabase(product: Product): Promise<void> {
  const row = productToSupabaseRow(product);
  const { error } = await supabase
    .from(INTEGRATION_CONFIG.supabase.productsTable)
    .upsert(row, { onConflict: 'id' });

  if (error) {
    throw new Error(`Supabase save failed: ${error.message}`);
  }
}

/**
 * Admin delete directly from Supabase public.products.
 */
export async function deleteProductFromSupabase(productId: string): Promise<void> {
  const { error } = await supabase
    .from(INTEGRATION_CONFIG.supabase.productsTable)
    .delete()
    .eq('id', productId);

  if (error) {
    throw new Error(`Supabase delete failed: ${error.message}`);
  }
}

/**
 * Live diagnostic probe for the Command Center Diagnostics tab.
 */
export async function checkSupabaseProductsHealth(): Promise<{
  connected: boolean;
  count: number;
  latencyMs: number;
  detail: string;
}> {
  const started = performance.now();
  try {
    const { count, error } = await supabase
      .from(INTEGRATION_CONFIG.supabase.productsTable)
      .select('id', { count: 'exact', head: true });
    const latencyMs = Math.round(performance.now() - started);

    if (error) {
      return {
        connected: false,
        count: 0,
        latencyMs,
        detail: `Supabase reachable (${INTEGRATION_CONFIG.supabase.url}) but query returned: ${error.message}`,
      };
    }

    const total = count ?? 0;
    return {
      connected: true,
      count: total,
      latencyMs,
      detail: `Connected to POS (${INTEGRATION_CONFIG.supabase.url}) — public.products has ${total} product row${total === 1 ? '' : 's'}`,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - started);
    return {
      connected: false,
      count: 0,
      latencyMs,
      detail: err instanceof Error ? err.message : 'Unable to reach Supabase POS project.',
    };
  }
}

export type RealtimeSyncMode = 'connecting' | 'realtime' | 'polling' | 'offline';

export interface ProductRealtimeSubscriptionOptions {
  getCategories: () => Category[];
  fallbackProducts: Product[];
  onUpsert: (product: Product) => void;
  onDelete: (productId: string) => void;
  onFullRefetch: () => Promise<void>;
  onModeChange?: (mode: RealtimeSyncMode) => void;
  pollIntervalMs?: number;
}

/**
 * Subscribes to Supabase Realtime postgres_changes on public.products.
 * Handles INSERT, UPDATE, and DELETE idempotently on open storefronts without refresh.
 * Gracefully falls back to periodic polling & tab-focus refetch if Realtime is unavailable.
 */
export function subscribeToSupabaseProducts({
  getCategories,
  fallbackProducts,
  onUpsert,
  onDelete,
  onFullRefetch,
  onModeChange,
  pollIntervalMs = 15000,
}: ProductRealtimeSubscriptionOptions): () => void {
  const fallbackProductById = new Map(fallbackProducts.map((p) => [p.id, p]));
  let isDisposed = false;
  let currentMode: RealtimeSyncMode = 'connecting';
  let hadSubscribedOnce = false;
  let needsReconnectSync = false;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let connectGraceTimer: ReturnType<typeof setTimeout> | null = null;

  const setMode = (nextMode: RealtimeSyncMode) => {
    if (isDisposed || currentMode === nextMode) return;
    currentMode = nextMode;
    onModeChange?.(nextMode);
  };

  const stopPolling = () => {
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  const triggerSafeRefetch = () => {
    if (isDisposed) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setMode('offline');
      return;
    }
    void onFullRefetch().catch(() => {
      // Keep current storefront state if transient network fetch fails
    });
  };

  const startFallbackPolling = () => {
    if (isDisposed) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setMode('offline');
    } else {
      setMode('polling');
    }
    if (pollTimer !== null) return;
    pollTimer = setInterval(() => {
      if (isDisposed) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      triggerSafeRefetch();
    }, pollIntervalMs);
  };

  const mapRowWithLatestCategories = (row: SupabaseProductRow): Product => {
    const categories = getCategories();
    const categoryNameById = new Map(categories.map((c) => [String(c.id), c.name]));
    const fallbackImageByCategory = new Map(categories.map((c) => [String(c.id), c.image]));
    return supabaseRowToProduct(
      row,
      categoryNameById,
      fallbackImageByCategory,
      fallbackProductById
    );
  };

  // Start a startup grace timer: if Realtime does not subscribe promptly (e.g., disabled publication
  // or blocked WebSocket), seamlessly activate polling fallback while keeping channel open.
  connectGraceTimer = setTimeout(() => {
    if (!isDisposed && currentMode === 'connecting') {
      startFallbackPolling();
    }
  }, 8000);

  let channel: ReturnType<typeof supabase.channel> | null = null;
  try {
    channel = supabase
      .channel(`public-products-sync-${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: INTEGRATION_CONFIG.supabase.productsTable,
        },
        (payload) => {
          if (isDisposed) return;

          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const rawRow = payload.new as Partial<SupabaseProductRow> | null;
            if (rawRow && typeof rawRow.id === 'string' && rawRow.id.trim().length > 0) {
              const mapped = mapRowWithLatestCategories(rawRow as SupabaseProductRow);
              onUpsert(mapped);
            } else {
              triggerSafeRefetch();
            }
            return;
          }

          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<SupabaseProductRow> | null;
            if (oldRow && typeof oldRow.id === 'string' && oldRow.id.trim().length > 0) {
              onDelete(oldRow.id);
            } else {
              triggerSafeRefetch();
            }
          }
        }
      )
      .subscribe((status) => {
        if (isDisposed) return;

        if (status === 'SUBSCRIBED') {
          if (connectGraceTimer !== null) {
            clearTimeout(connectGraceTimer);
            connectGraceTimer = null;
          }
          stopPolling();
          setMode('realtime');

          // Reconcile state if we recovered after a disconnect or fallback window
          if (hadSubscribedOnce || needsReconnectSync) {
            needsReconnectSync = false;
            triggerSafeRefetch();
          }
          hadSubscribedOnce = true;
          return;
        }

        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          needsReconnectSync = true;
          startFallbackPolling();
        }
      });
  } catch {
    startFallbackPolling();
  }

  // Re-sync cleanly when user returns to an open storefront tab or regains connectivity
  const handleVisibilityChange = () => {
    if (isDisposed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      if (currentMode !== 'realtime') {
        triggerSafeRefetch();
      }
    }
  };

  const handleOnline = () => {
    if (isDisposed) return;
    triggerSafeRefetch();
  };

  const handleOffline = () => {
    if (isDisposed) return;
    setMode('offline');
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  return () => {
    isDisposed = true;
    stopPolling();
    if (connectGraceTimer !== null) {
      clearTimeout(connectGraceTimer);
      connectGraceTimer = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
    if (channel) {
      void supabase.removeChannel(channel);
    }
  };
}

