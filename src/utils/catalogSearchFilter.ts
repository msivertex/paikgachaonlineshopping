import { Category, CategoryId, Product, ProductReviewAggregate } from '../types';

export type CatalogSortOption =
  | 'featured'
  | 'popularity'
  | 'price-asc'
  | 'price-desc'
  | 'rating';

export interface CatalogFilterOptions {
  selectedCategory: CategoryId;
  searchQuery: string;
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  vacuumOnly: boolean;
  dealsOnly: boolean;
  sortBy: CatalogSortOption;
}

export interface SearchSuggestionResults {
  categories: Category[];
  products: Product[];
  totalProductMatches: number;
}

/**
 * Normalizes Bangla and English text consistently (Unicode NFC, lowercase, collapsed whitespace)
 * so partial word matching works reliably across both scripts.
 */
export function normalizeSearchText(value: string | undefined | null): string {
  if (!value) return '';
  return value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

/**
 * Real stock check using actual product stock fields (no fake values).
 */
export function isProductInStock(product: Product): boolean {
  if (!product.inStock) return false;
  if (typeof product.stockCount === 'number') {
    return product.stockCount > 0;
  }
  return true;
}

/**
 * Matches a category against a Bangla or English partial-word search query.
 */
export function matchesCategorySearch(category: Category, query: string): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return false;

  const haystack = normalizeSearchText(
    [category.name, category.banglaName, category.description, category.id.replace(/-/g, ' ')].join(
      ' '
    )
  );
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Matches a product against a Bangla or English partial-word search query,
 * including its English title, Bangla title, category English+Bangla names,
 * origin, description, and badges.
 */
export function matchesProductSearch(
  product: Product,
  query: string,
  categoryMap?: Map<string, Category>
): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return true;

  const matchedCat = categoryMap?.get(product.category);
  const haystack = normalizeSearchText(
    [
      product.title,
      product.banglaTitle,
      product.categoryName,
      matchedCat?.name,
      matchedCat?.banglaName,
      product.origin,
      product.description,
      product.featureBadge,
      ...(product.featurePills || []),
    ].join(' ')
  );

  return tokens.every((token) => haystack.includes(token));
}

/**
 * Computes popularity score exclusively from real catalog flags
 * (best-seller, featured, trending) plus real verified customer review aggregates.
 * Never uses seeded/hardcoded rating or review counts.
 */
export function computePopularityScore(
  product: Product,
  reviewAggregates?: Record<string, ProductReviewAggregate>
): number {
  const agg = reviewAggregates?.[product.id];
  const realReviewBoost =
    agg && agg.reviewCount > 0 ? agg.reviewCount * agg.averageRating * 20 + agg.averageRating * 10 : 0;
  const bestSellerBoost = product.isBestSeller ? 500 : 0;
  const featuredBoost = product.isFeatured ? 250 : 0;
  const trendingBoost = product.isTrending ? 150 : 0;
  return bestSellerBoost + featuredBoost + trendingBoost + realReviewBoost;
}

/**
 * Produces ranked live autocomplete suggestions for categories (Bangla+English)
 * and products (English title, Bangla title, category, description).
 */
export function getSearchSuggestions(
  query: string,
  products: Product[],
  categories: Category[],
  maxCategories: number = 3,
  maxProducts: number = 6,
  reviewAggregates?: Record<string, ProductReviewAggregate>
): SearchSuggestionResults {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return { categories: [], products: [], totalProductMatches: 0 };
  }

  const categoryMap = new Map<string, Category>(categories.map((cat) => [cat.id, cat]));

  const scoredCategories = categories
    .filter((cat) => matchesCategorySearch(cat, normalizedQuery))
    .map((cat) => {
      const nameNorm = normalizeSearchText(cat.name);
      const bnNorm = normalizeSearchText(cat.banglaName);
      let score = 10;
      if (nameNorm === normalizedQuery || bnNorm === normalizedQuery) score += 100;
      else if (nameNorm.startsWith(normalizedQuery) || bnNorm.startsWith(normalizedQuery)) score += 70;
      else if (nameNorm.includes(normalizedQuery) || bnNorm.includes(normalizedQuery)) score += 45;
      return { cat, score };
    })
    .sort((a, b) => b.score - a.score || b.cat.itemCount - a.cat.itemCount);

  const matchingProducts = products
    .filter((prod) => matchesProductSearch(prod, normalizedQuery, categoryMap))
    .map((prod) => {
      const titleNorm = normalizeSearchText(prod.title);
      const bnTitleNorm = normalizeSearchText(prod.banglaTitle);
      const catObj = categoryMap.get(prod.category);
      const catNameNorm = normalizeSearchText(
        `${prod.categoryName} ${catObj?.name || ''} ${catObj?.banglaName || ''}`
      );
      let score = 0;

      if (titleNorm.startsWith(normalizedQuery) || bnTitleNorm.startsWith(normalizedQuery)) {
        score += 120;
      } else if (titleNorm.includes(normalizedQuery) || bnTitleNorm.includes(normalizedQuery)) {
        score += 80;
      }

      if (catNameNorm.includes(normalizedQuery)) {
        score += 40;
      }

      if (isProductInStock(prod)) {
        score += 10;
      }

      score += Math.min(20, Math.floor(computePopularityScore(prod, reviewAggregates) / 50));
      return { prod, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        computePopularityScore(b.prod, reviewAggregates) -
          computePopularityScore(a.prod, reviewAggregates)
    );

  return {
    categories: scoredCategories.slice(0, maxCategories).map((entry) => entry.cat),
    products: matchingProducts.slice(0, maxProducts).map((entry) => entry.prod),
    totalProductMatches: matchingProducts.length,
  };
}

/**
 * Computes actual minimum and maximum prices from the live product catalog.
 */
export function getCatalogPriceBounds(products: Product[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 };
  let min = Infinity;
  let max = -Infinity;
  for (const prod of products) {
    if (Number.isFinite(prod.price)) {
      if (prod.price < min) min = prod.price;
      if (prod.price > max) max = prod.price;
    }
  }
  return {
    min: Number.isFinite(min) ? min : 0,
    max: Number.isFinite(max) ? max : 0,
  };
}

/**
 * Parses a price input string into a clean non-negative number or null if blank/invalid.
 */
export function parsePriceInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

/**
 * Filters and sorts catalog products using only real product fields
 * and real visible customer review aggregates.
 */
export function filterAndSortCatalogProducts(
  products: Product[],
  categories: Category[],
  options: CatalogFilterOptions,
  reviewAggregates?: Record<string, ProductReviewAggregate>
): Product[] {
  const categoryMap = new Map<string, Category>(categories.map((cat) => [cat.id, cat]));
  let list = [...products];

  // Category filter
  if (options.selectedCategory !== 'all') {
    list = list.filter((p) => p.category === options.selectedCategory);
  }

  // Bilingual search filter (English + Bangla title, category names, origin, description)
  if (options.searchQuery.trim()) {
    list = list.filter((p) => matchesProductSearch(p, options.searchQuery, categoryMap));
  }

  // Price range (taka)
  if (options.minPrice !== null) {
    list = list.filter((p) => p.price >= options.minPrice!);
  }
  if (options.maxPrice !== null) {
    list = list.filter((p) => p.price <= options.maxPrice!);
  }

  // In-stock only filter
  if (options.inStockOnly) {
    list = list.filter((p) => isProductInStock(p));
  }

  // Vacuum-sealed packaging filter
  if (options.vacuumOnly) {
    list = list.filter(
      (p) =>
        p.packaging.toLowerCase().includes('vacuum') ||
        p.featurePills?.some((pill) => pill.toLowerCase().includes('vacuum'))
    );
  }

  // Special discount offers filter
  if (options.dealsOnly) {
    list = list.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
  }

  // Sorting
  switch (options.sortBy) {
    case 'price-asc':
      list.sort(
        (a, b) =>
          a.price - b.price ||
          computePopularityScore(b, reviewAggregates) - computePopularityScore(a, reviewAggregates)
      );
      break;
    case 'price-desc':
      list.sort(
        (a, b) =>
          b.price - a.price ||
          computePopularityScore(b, reviewAggregates) - computePopularityScore(a, reviewAggregates)
      );
      break;
    case 'popularity':
      list.sort(
        (a, b) =>
          computePopularityScore(b, reviewAggregates) - computePopularityScore(a, reviewAggregates)
      );
      break;
    case 'rating':
      list.sort((a, b) => {
        const aggA = reviewAggregates?.[a.id];
        const aggB = reviewAggregates?.[b.id];
        const avgDiff = (aggB?.averageRating ?? 0) - (aggA?.averageRating ?? 0);
        if (avgDiff !== 0) return avgDiff;
        const countDiff = (aggB?.reviewCount ?? 0) - (aggA?.reviewCount ?? 0);
        if (countDiff !== 0) return countDiff;
        return (
          computePopularityScore(b, reviewAggregates) - computePopularityScore(a, reviewAggregates)
        );
      });
      break;
    case 'featured':
    default:
      list.sort(
        (a, b) =>
          (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) ||
          computePopularityScore(b, reviewAggregates) - computePopularityScore(a, reviewAggregates)
      );
      break;
  }

  return list;
}
