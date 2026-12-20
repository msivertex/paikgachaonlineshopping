import type React from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { Product } from '../types';

import sundarbansHoneyImg from '../assets/images/sundarbans_wild_honey_1797535499576.jpg';
import dublarShutkiImg from '../assets/images/dublar_char_shutki_1797535500010.jpg';
import coastalSpicesImg from '../assets/images/coastal_chui_spices_1797535498936.jpg';
import mustardOilImg from '../assets/images/mustard_oil_bottle_1797535502958.jpg';
import golpataJaggeryImg from '../assets/images/golpata_palm_jaggery_1797535502811.jpg';
import ecoCraftsImg from '../assets/images/coastal_eco_crafts_1797535502390.jpg';
import organicRiceImg from '../assets/images/organic_coastal_rice_1797542493130.jpg';
import freshCrabFishImg from '../assets/images/fresh_coastal_crab_fish_1797542497028.jpg';
import sundarbansGheeImg from '../assets/images/sundarbans_ghee_dairy_1797542497824.jpg';
import sundarbansPicklesImg from '../assets/images/sundarbans_pickles_jars_1797542498167.jpg';
import naturalClayImg from '../assets/images/natural_clay_earthenware_1797542498259.jpg';
import artisanSeaSaltImg from '../assets/images/artisan_coastal_sea_salt_1797542498673.jpg';

interface KnownCatalogAsset {
  publicPath: string;
  bundledUrl: string;
  stem: string;
}

const KNOWN_CATALOG_ASSETS: KnownCatalogAsset[] = [
  {
    publicPath: '/products/sundarbans_wild_honey_1797535499576.jpg',
    bundledUrl: sundarbansHoneyImg,
    stem: 'sundarbans_wild_honey_1797535499576',
  },
  {
    publicPath: '/products/dublar_char_shutki_1797535500010.jpg',
    bundledUrl: dublarShutkiImg,
    stem: 'dublar_char_shutki_1797535500010',
  },
  {
    publicPath: '/products/coastal_chui_spices_1797535498936.jpg',
    bundledUrl: coastalSpicesImg,
    stem: 'coastal_chui_spices_1797535498936',
  },
  {
    publicPath: '/products/mustard_oil_bottle_1797535502958.jpg',
    bundledUrl: mustardOilImg,
    stem: 'mustard_oil_bottle_1797535502958',
  },
  {
    publicPath: '/products/golpata_palm_jaggery_1797535502811.jpg',
    bundledUrl: golpataJaggeryImg,
    stem: 'golpata_palm_jaggery_1797535502811',
  },
  {
    publicPath: '/products/coastal_eco_crafts_1797535502390.jpg',
    bundledUrl: ecoCraftsImg,
    stem: 'coastal_eco_crafts_1797535502390',
  },
  {
    publicPath: '/products/organic_coastal_rice_1797542493130.jpg',
    bundledUrl: organicRiceImg,
    stem: 'organic_coastal_rice_1797542493130',
  },
  {
    publicPath: '/products/fresh_coastal_crab_fish_1797542497028.jpg',
    bundledUrl: freshCrabFishImg,
    stem: 'fresh_coastal_crab_fish_1797542497028',
  },
  {
    publicPath: '/products/sundarbans_ghee_dairy_1797542497824.jpg',
    bundledUrl: sundarbansGheeImg,
    stem: 'sundarbans_ghee_dairy_1797542497824',
  },
  {
    publicPath: '/products/sundarbans_pickles_jars_1797542498167.jpg',
    bundledUrl: sundarbansPicklesImg,
    stem: 'sundarbans_pickles_jars_1797542498167',
  },
  {
    publicPath: '/products/natural_clay_earthenware_1797542498259.jpg',
    bundledUrl: naturalClayImg,
    stem: 'natural_clay_earthenware_1797542498259',
  },
  {
    publicPath: '/products/artisan_coastal_sea_salt_1797542498673.jpg',
    bundledUrl: artisanSeaSaltImg,
    stem: 'artisan_coastal_sea_salt_1797542498673',
  },
  {
    publicPath: '/products/sundarbans-herbal-wellness.svg',
    bundledUrl: '/products/sundarbans-herbal-wellness.svg',
    stem: 'sundarbans-herbal-wellness',
  },
  {
    publicPath: '/products/coastal-organic-veggies.svg',
    bundledUrl: '/products/coastal-organic-veggies.svg',
    stem: 'coastal-organic-veggies',
  },
  {
    publicPath: '/products/coastal-natural-beverages.svg',
    bundledUrl: '/products/coastal-natural-beverages.svg',
    stem: 'coastal-natural-beverages',
  },
];

const BUNDLED_PRODUCT_BY_ID = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));
const BUNDLED_PRODUCT_BY_TITLE = new Map<string, Product>(
  PRODUCTS.map((p) => [p.title.trim().toLowerCase(), p])
);
const BUNDLED_IMAGE_BY_CATEGORY = new Map<string, string>(
  CATEGORIES.map((c) => [String(c.id), c.image])
);

const DEFAULT_FALLBACK_IMAGE = sundarbansHoneyImg;
const DEFAULT_PUBLIC_IMAGE = '/products/sundarbans_wild_honey_1797535499576.jpg';

/**
 * Returns true if the URL points to a dev-only filesystem or source path that will 404 in production.
 */
export function isDevFilesystemPath(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith('/app/') ||
    lower.startsWith('/src/') ||
    lower.startsWith('/@fs/') ||
    lower.startsWith('/workspace/') ||
    lower.startsWith('/home/') ||
    lower.startsWith('/users/') ||
    lower.startsWith('file://') ||
    /^[a-z]:[\\/]/i.test(trimmed) ||
    lower.includes('/app/applet/') ||
    lower.includes('/src/assets/')
  );
}

/**
 * Validates that a URL is safe and publicly renderable (blocks javascript:, data:, and dev filesystem paths).
 */
export function isValidRenderableImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || isDevFilesystemPath(trimmed)) return false;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return false;
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function matchKnownCatalogAsset(rawUrl: string): KnownCatalogAsset | null {
  const normalized = rawUrl.trim().toLowerCase();
  if (!normalized) return null;

  for (const asset of KNOWN_CATALOG_ASSETS) {
    if (
      normalized === asset.publicPath.toLowerCase() ||
      normalized === asset.bundledUrl.toLowerCase() ||
      normalized.includes(asset.stem.toLowerCase())
    ) {
      return asset;
    }
  }
  return null;
}

export interface ProductImageRef {
  id?: string;
  title?: string;
  category?: string;
  image?: string | null;
}

/**
 * Finds the guaranteed bundled/public catalog fallback image for any product by ID, title, or category.
 */
export function getBundledFallbackImage(product?: ProductImageRef | null): string {
  if (product) {
    if (product.id) {
      const byId = BUNDLED_PRODUCT_BY_ID.get(product.id);
      if (byId?.image) return byId.image;
    }
    if (product.title) {
      const byTitle = BUNDLED_PRODUCT_BY_TITLE.get(product.title.trim().toLowerCase());
      if (byTitle?.image) return byTitle.image;
    }
    if (product.category) {
      const byCat = BUNDLED_IMAGE_BY_CATEGORY.get(String(product.category));
      if (byCat) return byCat;
    }
  }
  return DEFAULT_FALLBACK_IMAGE;
}

/**
 * Resolves any product image URL into a guaranteed renderable URL for the browser.
 * Automatically repairs /app/applet/... or /src/... dev paths to bundled/public catalog assets.
 */
export function resolveProductImageUrl(
  rawUrl: string | null | undefined,
  product?: ProductImageRef | null
): string {
  const candidate = typeof rawUrl === 'string' ? rawUrl.trim() : '';

  if (candidate) {
    // If it matches a known built-in asset (including broken /app/applet/... paths), return the bundled asset URL
    const matchedAsset = matchKnownCatalogAsset(candidate);
    if (matchedAsset) {
      return matchedAsset.bundledUrl;
    }

    // Preserve valid remote URLs (e.g., Cloudinary https://res.cloudinary.com/...) or valid public paths
    if (isValidRenderableImageUrl(candidate)) {
      return candidate;
    }
  }

  return getBundledFallbackImage(product);
}

/**
 * Resolves a product's image gallery to clean, deduplicated, renderable URLs.
 */
export function resolveProductGalleryUrls(
  rawGallery: unknown,
  primaryImage: string | null | undefined,
  product?: ProductImageRef | null
): string[] {
  const resolvedPrimary = resolveProductImageUrl(primaryImage, product);
  const result: string[] = [];

  if (resolvedPrimary) {
    result.push(resolvedPrimary);
  }

  if (Array.isArray(rawGallery)) {
    for (const entry of rawGallery) {
      if (typeof entry !== 'string' || !entry.trim()) continue;
      const matchedAsset = matchKnownCatalogAsset(entry);
      const cleanUrl = matchedAsset
        ? matchedAsset.bundledUrl
        : isValidRenderableImageUrl(entry)
        ? entry.trim()
        : '';
      if (cleanUrl && !result.includes(cleanUrl)) {
        result.push(cleanUrl);
      }
    }
  }

  return result;
}

/**
 * Normalizes an image URL for persistence in Supabase or Firestore.
 * NEVER stores /app/applet/... or /src/... dev paths; converts built-in assets to permanent /products/... URLs
 * and preserves valid external/Cloudinary https:// URLs unchanged.
 */
export function sanitizeImageUrlForStorage(
  rawUrl: string | null | undefined,
  product?: ProductImageRef | null
): string {
  const candidate = typeof rawUrl === 'string' ? rawUrl.trim() : '';

  if (candidate) {
    const matchedAsset = matchKnownCatalogAsset(candidate);
    if (matchedAsset) {
      return matchedAsset.publicPath;
    }

    if (isValidRenderableImageUrl(candidate)) {
      return candidate;
    }
  }

  const fallbackBundled = getBundledFallbackImage(product);
  const fallbackAsset = matchKnownCatalogAsset(fallbackBundled);
  return fallbackAsset ? fallbackAsset.publicPath : DEFAULT_PUBLIC_IMAGE;
}

/**
 * Sanitizes a gallery array for persistence in Supabase/Firestore so dev paths are never stored.
 */
export function sanitizeGalleryForStorage(
  rawGallery: unknown,
  primaryImage: string | null | undefined,
  product?: ProductImageRef | null
): string[] {
  const safePrimary = sanitizeImageUrlForStorage(primaryImage, product);
  const result: string[] = [];

  if (safePrimary) {
    result.push(safePrimary);
  }

  if (Array.isArray(rawGallery)) {
    for (const entry of rawGallery) {
      if (typeof entry !== 'string' || !entry.trim()) continue;
      const matchedAsset = matchKnownCatalogAsset(entry);
      const safeUrl = matchedAsset
        ? matchedAsset.publicPath
        : isValidRenderableImageUrl(entry)
        ? entry.trim()
        : '';
      if (safeUrl && !result.includes(safeUrl)) {
        result.push(safeUrl);
      }
    }
  }

  return result;
}

/**
 * Universal img onError handler that swaps broken product images to their bundled catalog fallback
 * without risking infinite error loops.
 */
export function handleProductImageError(
  event: React.SyntheticEvent<HTMLImageElement>,
  product?: ProductImageRef | null
): void {
  const img = event.currentTarget;
  if (img.dataset.posFallbackApplied === '1') return;

  const fallback = getBundledFallbackImage(product);
  img.dataset.posFallbackApplied = '1';
  if (img.src !== fallback) {
    img.src = fallback;
  }
}
