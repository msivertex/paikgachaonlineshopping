import { Category, CategoryId, Product, ProductReviewAggregate } from '../types';
import { isProductInStock } from './catalogSearchFilter';
import { sanitizeImageUrlForStorage } from './productImages';

export const SEO_LIVE_ORIGIN = 'https://paikgachaonlineshopping.vercel.app';

export const DEFAULT_SEO_TITLE =
  'Paikgacha Online Shopping (POS) | পাইকগাছা অনলাইন শপিং — Coastal & Sundarbans Organics';
export const DEFAULT_SEO_DESCRIPTION =
  'Paikgacha Online Shopping (POS), a sister concern of MSI VERTEX — Authentic Sundarbans wild honey, Dublar Char organic shutki, Khulna Chui Jhal, coastal spices & eco crafts. Cash on Delivery across Paikgacha (৳40) & Khulna division (৳80).';
export const DEFAULT_SEO_IMAGE = `${SEO_LIVE_ORIGIN}/assets/aistudio/pos-website-logo_f8d18de4.png`;
export const DEFAULT_SEO_IMAGE_ALT =
  'Paikgacha Online Shopping (POS) — Coastal & Sundarbans Organic Storefront';

const DYNAMIC_JSONLD_SCRIPT_ID = 'pos-dynamic-jsonld';

/**
 * Parses ?category=<id> from the current URL (if it matches a valid category).
 */
export function parseCategoryIdFromUrl(
  categories: Category[],
  searchString?: string
): CategoryId | null {
  const rawSearch =
    typeof searchString === 'string'
      ? searchString
      : typeof window !== 'undefined'
      ? window.location.search
      : '';
  if (!rawSearch) return null;
  try {
    const params = new URLSearchParams(rawSearch);
    const catParam = params.get('category')?.trim();
    if (!catParam || catParam === 'all') return null;
    const match = categories.find((c) => c.id === catParam);
    return match ? match.id : null;
  } catch {
    return null;
  }
}

/**
 * Converts a product or category image into an absolute public URL on paikgachaonlineshopping.vercel.app
 * (or preserves valid external Cloudinary https:// URLs). Never emits dev paths.
 */
export function toAbsoluteLiveImageUrl(
  rawUrl: string | null | undefined,
  product?: Partial<Pick<Product, 'id' | 'title' | 'category' | 'image'>> | null
): string {
  const safePath = sanitizeImageUrlForStorage(rawUrl, product);
  if (/^https?:\/\//i.test(safePath)) {
    return safePath;
  }
  const normalized = safePath.startsWith('/') ? safePath : `/${safePath}`;
  return `${SEO_LIVE_ORIGIN}${normalized}`;
}

/**
 * Builds Schema.org Product JSON-LD for a live product deep-link view.
 * Includes aggregateRating STRICTLY when real visible customer reviews exist (omitted when none).
 */
export function buildProductJsonLd(
  product: Product,
  reviewAggregate?: ProductReviewAggregate | null
): Record<string, unknown> {
  const canonicalUrl = `${SEO_LIVE_ORIGIN}/?product=${encodeURIComponent(product.id)}`;
  const primaryImage = toAbsoluteLiveImageUrl(product.image, product);
  const galleryUrls = Array.isArray(product.gallery)
    ? product.gallery
        .map((url) => toAbsoluteLiveImageUrl(url, product))
        .filter((url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx)
    : [];
  const images = [primaryImage, ...galleryUrls.filter((u) => u !== primaryImage)];

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    alternateName: product.banglaTitle,
    sku: product.id,
    image: images.length === 1 ? images[0] : images,
    description: `${product.description} Origin: ${product.origin}. Pack: ${product.unit}.`,
    category: product.categoryName,
    url: canonicalUrl,
    brand: {
      '@type': 'Brand',
      name: 'Paikgacha Online Shopping (POS)',
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'BDT',
      price: String(product.price),
      availability: isProductInStock(product)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Paikgacha Online Shopping (POS) — MSI VERTEX',
      },
    },
  };

  if (reviewAggregate && reviewAggregate.reviewCount > 0 && reviewAggregate.averageRating > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: reviewAggregate.averageRating.toFixed(1),
      reviewCount: reviewAggregate.reviewCount,
      bestRating: '5',
      worstRating: '1',
    };
  }

  return schema;
}

/**
 * Builds Schema.org ItemList JSON-LD for the homepage catalog or an active category view.
 */
export function buildCatalogItemListJsonLd(
  products: Product[],
  activeCategory?: Category | null
): Record<string, unknown> {
  const listUrl = activeCategory
    ? `${SEO_LIVE_ORIGIN}/?category=${encodeURIComponent(activeCategory.id)}`
    : `${SEO_LIVE_ORIGIN}/`;
  const listName = activeCategory
    ? `${activeCategory.name} (${activeCategory.banglaName}) — Paikgacha Online Shopping`
    : 'Paikgacha Online Shopping (POS) — Coastal & Sundarbans Organic Catalog';

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    url: listUrl,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 30).map((prod, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SEO_LIVE_ORIGIN}/?product=${encodeURIComponent(prod.id)}`,
      name: `${prod.title} (${prod.banglaTitle})`,
    })),
  };
}

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  selectorValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${selectorValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(selectorAttr, selectorValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertDynamicJsonLd(payload: Record<string, unknown>): void {
  if (typeof document === 'undefined') return;
  let script = document.getElementById(DYNAMIC_JSONLD_SCRIPT_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = DYNAMIC_JSONLD_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export interface StorefrontSeoState {
  activeProduct: Product | null;
  selectedCategory: CategoryId;
  categories: Category[];
  visibleProducts: Product[];
  reviewAggregates: Record<string, ProductReviewAggregate>;
}

/**
 * Dynamically updates <title>, meta description, canonical URL, Open Graph, Twitter cards,
 * and structured data (Product JSON-LD or Catalog ItemList JSON-LD) based on the active view.
 */
export function applyStorefrontSeo(state: StorefrontSeoState): void {
  if (typeof document === 'undefined') return;

  const { activeProduct, selectedCategory, categories, visibleProducts, reviewAggregates } = state;

  if (activeProduct) {
    const canonicalUrl = `${SEO_LIVE_ORIGIN}/?product=${encodeURIComponent(activeProduct.id)}`;
    const title = `${activeProduct.title} (${activeProduct.banglaTitle}) — ৳${activeProduct.price} | Paikgacha Online Shopping`;
    const description = `Order ${activeProduct.title} (${activeProduct.banglaTitle}) at ৳${activeProduct.price} (${activeProduct.unit}) from Paikgacha Online Shopping (POS). ${activeProduct.origin}. Cash on Delivery in Paikgacha (৳40) & Khulna division (৳80).`;
    const ogImage = toAbsoluteLiveImageUrl(activeProduct.image, activeProduct);
    const ogImageAlt = `${activeProduct.title} — ${activeProduct.banglaTitle}`;

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag('property', 'og:type', 'product');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:image:alt', ogImageAlt);

    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);

    upsertDynamicJsonLd(
      buildProductJsonLd(activeProduct, reviewAggregates[activeProduct.id] || null)
    );
    return;
  }

  const activeCategory =
    selectedCategory !== 'all'
      ? categories.find((c) => c.id === selectedCategory) || null
      : null;

  if (activeCategory) {
    const canonicalUrl = `${SEO_LIVE_ORIGIN}/?category=${encodeURIComponent(activeCategory.id)}`;
    const title = `${activeCategory.name} (${activeCategory.banglaName}) | Paikgacha Online Shopping (POS)`;
    const description = `Shop authentic ${activeCategory.name} (${activeCategory.banglaName}) from Paikgacha Online Shopping (POS). ${activeCategory.description} Cash on Delivery across Paikgacha & Khulna division.`;
    const ogImage = toAbsoluteLiveImageUrl(activeCategory.image, {
      category: activeCategory.id,
      image: activeCategory.image,
    });
    const ogImageAlt = `${activeCategory.name} — ${activeCategory.banglaName}`;

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:image:alt', ogImageAlt);

    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);

    const categoryProducts = visibleProducts.filter((p) => p.category === activeCategory.id);
    upsertDynamicJsonLd(buildCatalogItemListJsonLd(categoryProducts, activeCategory));
    return;
  }

  // Homepage default
  const homeCanonical = `${SEO_LIVE_ORIGIN}/`;
  document.title = DEFAULT_SEO_TITLE;
  upsertMetaTag('name', 'description', DEFAULT_SEO_DESCRIPTION);
  upsertCanonicalLink(homeCanonical);

  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:title', DEFAULT_SEO_TITLE);
  upsertMetaTag('property', 'og:description', DEFAULT_SEO_DESCRIPTION);
  upsertMetaTag('property', 'og:url', homeCanonical);
  upsertMetaTag('property', 'og:image', DEFAULT_SEO_IMAGE);
  upsertMetaTag('property', 'og:image:alt', DEFAULT_SEO_IMAGE_ALT);

  upsertMetaTag('name', 'twitter:title', DEFAULT_SEO_TITLE);
  upsertMetaTag('name', 'twitter:description', DEFAULT_SEO_DESCRIPTION);
  upsertMetaTag('name', 'twitter:image', DEFAULT_SEO_IMAGE);
  upsertMetaTag('name', 'twitter:image:alt', DEFAULT_SEO_IMAGE_ALT);

  upsertDynamicJsonLd(buildCatalogItemListJsonLd(visibleProducts, null));
}
