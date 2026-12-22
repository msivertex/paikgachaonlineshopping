import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  db,
  handleFirestoreError,
  isAuthorizedAdminUser,
  OperationType,
} from '../firebase';
import { Category, CategoryId, Product } from '../types';
import { CATEGORIES, PRODUCTS } from '../data/products';
import {
  deleteProductFromSupabase,
  fetchProductsFromSupabase,
  isSafeAssetUrl,
  upsertProductToSupabase,
} from './supabaseProducts';
import {
  resolveProductImageUrl,
  sanitizeGalleryForStorage,
  sanitizeImageUrlForStorage,
} from './productImages';

const BUILTIN_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

export interface ProductSaveInput {
  id: string;
  title: string;
  banglaTitle: string;
  category: CategoryId;
  categoryName: string;
  price: number;
  originalPrice?: number;
  unit: string;
  stockCount: number;
  description: string;
  image: string;
  gallery?: string[];
  videoUrl?: string;
  origin: string;
  shelfLife: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
}

export interface CategorySaveInput {
  id: string;
  name: string;
  banglaName: string;
  description: string;
  iconName: string;
  image: string;
  featuredTag?: string;
  color: string;
}

export function sanitizeSlugId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
}

/**
 * Computes live item counts on every category based on the active products list.
 */
export function attachLiveCategoryCounts(
  categories: Category[],
  products: Product[]
): Category[] {
  const countMap = new Map<string, number>();
  for (const prod of products) {
    countMap.set(prod.category, (countMap.get(prod.category) ?? 0) + 1);
  }
  return categories.map((cat) => ({
    ...cat,
    itemCount: countMap.get(cat.id) ?? 0,
  }));
}

/**
 * Loads live catalog (75 default products + 15 default categories merged with
 * any Firestore additions, edits, stock overrides, and deletions).
 */
export async function fetchLiveCatalog(): Promise<{
  products: Product[];
  categories: Category[];
}> {
  // 1. Load Categories overrides & additions
  let mergedCategories: Category[] = [...CATEGORIES];
  try {
    const catSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
    if (!catSnap.empty) {
      const catMap = new Map<string, Category>(CATEGORIES.map((c) => [c.id, { ...c }]));
      catSnap.docs.forEach((docSnap) => {
        const d = docSnap.data();
        const catId = String(d.id || docSnap.id);
        const existing = catMap.get(catId);
        catMap.set(catId, {
          id: catId,
          name: typeof d.name === 'string' && d.name ? d.name : existing?.name || catId,
          banglaName:
            typeof d.banglaName === 'string' && d.banglaName
              ? d.banglaName
              : existing?.banglaName || '',
          description:
            typeof d.description === 'string' && d.description
              ? d.description
              : existing?.description || '',
          iconName:
            typeof d.iconName === 'string' && d.iconName
              ? d.iconName
              : existing?.iconName || 'Leaf',
          image:
            typeof d.image === 'string' && d.image
              ? d.image
              : existing?.image || CATEGORIES[0].image,
          featuredTag:
            typeof d.featuredTag === 'string' && d.featuredTag.trim()
              ? d.featuredTag
              : undefined,
          color:
            typeof d.color === 'string' && d.color ? d.color : existing?.color || 'emerald',
          itemCount: existing?.itemCount ?? 0,
        });
      });
      mergedCategories = Array.from(catMap.values());
    }
  } catch (err) {
    console.warn('Could not load Firestore categories; using default 15 categories.', err);
  }

  const categoryNameById = new Map(mergedCategories.map((c) => [c.id, c.name]));

  // 2. Primary Product Store: Supabase public.products (seeds 75 products if table is empty)
  const supabaseResult = await fetchProductsFromSupabase(mergedCategories, PRODUCTS);
  if (supabaseResult && supabaseResult.products.length > 0) {
    const liveProducts = supabaseResult.products.map((p) => ({
      ...p,
      categoryName: categoryNameById.get(p.category) || p.categoryName,
    }));
    return {
      products: fixCatalogProducts(liveProducts),
      categories: attachLiveCategoryCounts(mergedCategories, fixCatalogProducts(liveProducts)),
    };
  }

  // 3. Fallback when Supabase is unavailable/empty: Local 75 catalog + any Firestore overrides
  let mergedProducts: Product[] = [...PRODUCTS];
  try {
    const prodSnap = await getDocs(query(collection(db, 'products'), limit(300)));
    if (!prodSnap.empty) {
      const prodMap = new Map<string, Product>(PRODUCTS.map((p) => [p.id, { ...p }]));
      const deletedIds = new Set<string>();

      prodSnap.docs.forEach((docSnap) => {
        const d = docSnap.data();
        const prodId = String(d.productId || docSnap.id);
        if (d.deleted === true) {
          deletedIds.add(prodId);
          return;
        }

        const existing = prodMap.get(prodId);
        const resolvedCat =
          (typeof d.category === 'string' && d.category) ||
          existing?.category ||
          'sundarbans-honey';
        const resolvedCatName =
          (typeof d.categoryName === 'string' && d.categoryName) ||
          categoryNameById.get(resolvedCat) ||
          existing?.categoryName ||
          'Sundarbans Honey & Forest Goods';

        const resolvedPrice =
          typeof d.price === 'number' ? d.price : existing?.price ?? 0;
        const resolvedOriginalPrice =
          typeof d.originalPrice === 'number' && d.originalPrice > 0
            ? d.originalPrice
            : d.originalPrice === 0
            ? undefined
            : existing?.originalPrice;
        const resolvedStock =
          typeof d.stockCount === 'number' ? d.stockCount : existing?.stockCount ?? 0;
        const resolvedInStock =
          typeof d.inStock === 'boolean' ? d.inStock : resolvedStock > 0;
        const resolvedUnit =
          typeof d.unit === 'string' && d.unit ? d.unit : existing?.unit || 'Standard Pack';
        const resolvedImage = resolveProductImageUrl(
          typeof d.image === 'string' && d.image ? d.image : existing?.image,
          {
            id: prodId,
            title: typeof d.title === 'string' && d.title ? d.title : existing?.title,
            category: resolvedCat,
          }
        );

        if (existing) {
          prodMap.set(prodId, {
            ...existing,
            title: typeof d.title === 'string' && d.title ? d.title : existing.title,
            banglaTitle:
              typeof d.banglaTitle === 'string' && d.banglaTitle
                ? d.banglaTitle
                : existing.banglaTitle,
            category: resolvedCat,
            categoryName: resolvedCatName,
            price: resolvedPrice,
            originalPrice: resolvedOriginalPrice,
            unit: resolvedUnit,
            stockCount: resolvedStock,
            inStock: resolvedInStock,
            description:
              typeof d.description === 'string' && d.description
                ? d.description
                : existing.description,
            image: resolvedImage,
            origin:
              typeof d.origin === 'string' && d.origin ? d.origin : existing.origin,
            shelfLife:
              typeof d.shelfLife === 'string' && d.shelfLife
                ? d.shelfLife
                : existing.shelfLife,
            isFeatured:
              typeof d.isFeatured === 'boolean' ? d.isFeatured : existing.isFeatured,
            isBestSeller:
              typeof d.isBestSeller === 'boolean' ? d.isBestSeller : existing.isBestSeller,
            isTrending:
              typeof d.isTrending === 'boolean' ? d.isTrending : existing.isTrending,
          });
        } else {
          // Brand new admin-added product
          prodMap.set(prodId, {
            id: prodId,
            title: typeof d.title === 'string' && d.title ? d.title : 'Coastal Specialty',
            banglaTitle:
              typeof d.banglaTitle === 'string' && d.banglaTitle
                ? d.banglaTitle
                : typeof d.title === 'string'
                ? d.title
                : 'উপকূলীয় পণ্য',
            category: resolvedCat,
            categoryName: resolvedCatName,
            price: resolvedPrice,
            originalPrice: resolvedOriginalPrice,
            rating: 5.0,
            reviewsCount: 0,
            image: resolvedImage,
            unit: resolvedUnit,
            inStock: resolvedInStock,
            stockCount: resolvedStock,
            isFeatured: Boolean(d.isFeatured),
            isBestSeller: Boolean(d.isBestSeller),
            isTrending: Boolean(d.isTrending),
            description:
              typeof d.description === 'string' && d.description
                ? d.description
                : 'Authentic coastal specialty sourced directly via Paikgacha Online Shopping.',
            features: ['100% Authentic Coastal Origin', 'Direct Paikgacha Hub Dispatch'],
            weightOrSizeOptions: [`${resolvedUnit} (৳${resolvedPrice})`],
            origin:
              typeof d.origin === 'string' && d.origin ? d.origin : 'Paikgacha, Khulna',
            shelfLife:
              typeof d.shelfLife === 'string' && d.shelfLife
                ? d.shelfLife
                : '6 Months',
            packaging: 'Sealed Food-Grade Pack',
            shippingSpecs: 'Paikgacha ৳40 • Khulna Regional ৳80',
          });
        }
      });

      // Keep custom-added products at the top or merged cleanly, excluding deleted IDs
      const customAdded: Product[] = [];
      const builtInMerged: Product[] = [];
      for (const [id, prod] of prodMap.entries()) {
        if (deletedIds.has(id)) continue;
        if (BUILTIN_PRODUCT_IDS.has(id)) {
          builtInMerged.push(prod);
        } else {
          customAdded.push(prod);
        }
      }
      mergedProducts = [...customAdded, ...builtInMerged];
    }
  } catch (err) {
    console.warn('Could not load Firestore products; using default 75 products.', err);
  }

  // Ensure every product's categoryName stays aligned with any edited category name
  mergedProducts = mergedProducts.map((p) => ({
    ...p,
    categoryName: categoryNameById.get(p.category) || p.categoryName,
  }));

  return {
    products: fixCatalogProducts(mergedProducts),
    categories: attachLiveCategoryCounts(mergedCategories, fixCatalogProducts(mergedProducts)),
  };
}

/**
 * Saves (adds or edits) a full product document to Cloud Firestore and returns the merged Product object.
 */
export async function saveCatalogProduct(
  user: User,
  input: ProductSaveInput,
  existingProduct?: Product | null
): Promise<Product> {
  if (!isAuthorizedAdminUser(user)) {
    throw new Error('Unauthorized administrator action.');
  }

  const sanitizedId = sanitizeSlugId(input.id || input.title);
  if (!sanitizedId || !/^[A-Za-z0-9_-]+$/.test(sanitizedId)) {
    throw new Error('Product ID must use letters, numbers, hyphens, or underscores.');
  }

  const sanitizedTitle = input.title.trim().slice(0, 200);
  if (!sanitizedTitle) {
    throw new Error('Product title is required.');
  }

  const safePrice = Math.min(1000000, Math.max(0, Number(input.price) || 0));
  const safeOriginalPrice =
    input.originalPrice !== undefined && Number(input.originalPrice) > 0
      ? Math.min(1000000, Math.max(0, Number(input.originalPrice)))
      : 0;
  const safeStock = Math.min(100000, Math.max(0, Math.floor(Number(input.stockCount) || 0)));
  const safeBangla = (input.banglaTitle.trim() || sanitizedTitle).slice(0, 200);
  const safeUnit = (input.unit.trim() || 'Standard Pack').slice(0, 120);
  const safeDescription = (
    input.description.trim() || 'Authentic coastal specialty from Paikgacha, Khulna.'
  ).slice(0, 2000);
  const productRef = {
    id: sanitizedId,
    title: sanitizedTitle,
    category: sanitizeSlugId(input.category || 'sundarbans-honey') || 'sundarbans-honey',
  };
  const safeImageRaw = (input.image.trim() || existingProduct?.image || PRODUCTS[0].image).slice(
    0,
    1000
  );
  const safeImage = sanitizeImageUrlForStorage(safeImageRaw, productRef).slice(0, 1000);

  const rawGallery = Array.isArray(input.gallery) ? input.gallery : existingProduct?.gallery || [];
  const cleanGallery = sanitizeGalleryForStorage(rawGallery, safeImage, productRef).map((url) =>
    url.slice(0, 1000)
  );

  const rawVideoUrl = input.videoUrl?.trim().slice(0, 1000);
  const safeVideoUrl = rawVideoUrl && isSafeAssetUrl(rawVideoUrl) ? rawVideoUrl : undefined;

  const safeOrigin = (input.origin.trim() || 'Paikgacha, Khulna').slice(0, 200);
  const safeShelfLife = (input.shelfLife.trim() || '6 Months').slice(0, 160);
  const safeCategory = sanitizeSlugId(input.category || 'sundarbans-honey') || 'sundarbans-honey';
  const safeCategoryName = (input.categoryName.trim() || safeCategory).slice(0, 160);

  const savedProduct: Product = {
    ...(existingProduct || {
      rating: 5.0,
      reviewsCount: 0,
      features: ['100% Authentic Coastal Origin', 'Direct Paikgacha Hub Dispatch'],
      packaging: 'Sealed Food-Grade Pack',
      shippingSpecs: 'Paikgacha ৳40 • Khulna Regional ৳80',
    }),
    id: sanitizedId,
    title: sanitizedTitle,
    banglaTitle: safeBangla,
    category: safeCategory,
    categoryName: safeCategoryName,
    price: safePrice,
    originalPrice: safeOriginalPrice > 0 ? safeOriginalPrice : undefined,
    unit: safeUnit,
    stockCount: safeStock,
    inStock: safeStock > 0,
    description: safeDescription,
    image: safeImage,
    gallery: cleanGallery,
    videoUrl: safeVideoUrl,
    origin: safeOrigin,
    shelfLife: safeShelfLife,
    isFeatured: Boolean(input.isFeatured),
    isBestSeller: Boolean(input.isBestSeller),
    isTrending: Boolean(input.isTrending),
    weightOrSizeOptions:
      existingProduct?.weightOrSizeOptions && existingProduct.weightOrSizeOptions.length > 0
        ? existingProduct.weightOrSizeOptions
        : [`${safeUnit} (৳${safePrice})`],
  };

  // Primary write: Supabase public.products
  await upsertProductToSupabase(savedProduct);

  // Secondary non-blocking mirror to Firestore for fallback resilience
  const firestorePayload = {
    productId: sanitizedId,
    title: sanitizedTitle,
    banglaTitle: safeBangla,
    category: safeCategory,
    categoryName: safeCategoryName,
    price: safePrice,
    originalPrice: safeOriginalPrice,
    unit: safeUnit,
    stockCount: safeStock,
    inStock: safeStock > 0,
    description: safeDescription,
    image: safeImage,
    origin: safeOrigin,
    shelfLife: safeShelfLife,
    isFeatured: Boolean(input.isFeatured),
    isBestSeller: Boolean(input.isBestSeller),
    isTrending: Boolean(input.isTrending),
    deleted: false,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'products', sanitizedId), firestorePayload);
  } catch {
    // Supabase write already succeeded as primary product store
  }

  return savedProduct;
}

/**
 * Deletes a product directly from Supabase public.products and mirrors cleanup in Firestore.
 */
export async function deleteCatalogProduct(user: User, product: Product): Promise<void> {
  if (!isAuthorizedAdminUser(user)) {
    throw new Error('Unauthorized administrator action.');
  }

  // Primary delete: Supabase public.products
  await deleteProductFromSupabase(product.id);

  // Secondary non-blocking cleanup in Firestore fallback
  try {
    if (BUILTIN_PRODUCT_IDS.has(product.id)) {
      await setDoc(doc(db, 'products', product.id), {
        productId: product.id,
        title: product.title.slice(0, 200),
        stockCount: 0,
        inStock: false,
        price: Math.max(0, Number(product.price) || 0),
        deleted: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'products', product.id));
    }
  } catch {
    // Supabase delete already succeeded as primary product store
  }
}

/**
 * Saves (adds or edits) a category in Cloud Firestore and returns the Category object.
 */
export async function saveCatalogCategory(
  user: User,
  input: CategorySaveInput
): Promise<Category> {
  if (!isAuthorizedAdminUser(user)) {
    throw new Error('Unauthorized administrator action.');
  }

  const sanitizedId = sanitizeSlugId(input.id || input.name);
  if (!sanitizedId || !/^[A-Za-z0-9_-]+$/.test(sanitizedId)) {
    throw new Error('Category ID must use letters, numbers, hyphens, or underscores.');
  }

  const safeName = input.name.trim().slice(0, 160);
  const safeBangla = (input.banglaName.trim() || safeName).slice(0, 160);
  const safeDesc = (input.description.trim() || 'Coastal & Sundarbans specialty collection.').slice(
    0,
    500
  );
  const safeIcon = (input.iconName.trim() || 'Leaf').slice(0, 60);
  const safeImage = (input.image.trim() || CATEGORIES[0].image).slice(0, 1000);
  const safeColor = (input.color.trim() || 'emerald').slice(0, 60);
  const safeFeaturedTag = input.featuredTag?.trim().slice(0, 80);

  if (!safeName) {
    throw new Error('Category name is required.');
  }

  const payload: Record<string, unknown> = {
    id: sanitizedId,
    name: safeName,
    banglaName: safeBangla,
    description: safeDesc,
    iconName: safeIcon,
    image: safeImage,
    color: safeColor,
    updatedAt: serverTimestamp(),
  };

  if (safeFeaturedTag) {
    payload.featuredTag = safeFeaturedTag;
  }

  const path = `categories/${sanitizedId}`;
  try {
    await setDoc(doc(db, 'categories', sanitizedId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    id: sanitizedId,
    name: safeName,
    banglaName: safeBangla,
    description: safeDesc,
    iconName: safeIcon,
    image: safeImage,
    featuredTag: safeFeaturedTag || undefined,
    color: safeColor,
    itemCount: 0,
  };
}

const FIXED_IMAGES: Record<string, string> = {
  'craft-sandesh-mould': 'https://th.bing.com/th/id/OIP.FiYezng7TUkAqTmzsVMZuQHaHa?w=900&h=900&c=7&r=0&o=7&pid=1.7',
  'craft-brass-thali': 'https://th.bing.com/th/id/OIP.NDnQvEXz2RxXMmQ3qPf8LQHaHa?w=900&h=900&c=7&r=0&o=7&pid=1.7',
  'veg-pumpkin-okra': 'https://th.bing.com/th/id/OIP.mAo1lQf2Ju8foN3nl6OiYQHaE8?w=900&h=600&c=7&r=0&o=7&pid=1.7',
  'veg-bombai-chilli': 'https://th.bing.com/th/id/OIP.gG8qJgEZtgUAsGomEHmlRgHaHa?w=900&h=900&c=7&r=0&o=7&pid=1.7',
  'veg-drumstick': 'https://th.bing.com/th/id/OIP.Da8kP5yW0iZvJm0YvW1xKQHaE8?w=900&h=600&c=7&r=0&o=7&pid=1.7',
  'veg-kochur-loti': 'https://th.bing.com/th/id/OIP.OLdV3Hq5ZdORjwOJZAlbvwHaGB?w=900&h=750&c=7&r=0&o=7&pid=1.7',
  'salt-sea-chui-jhal': 'https://th.bing.com/th/id/OIP.NQhfsT7eUCLsnz1VjjAduwHaFJ?w=900&h=675&c=7&r=0&o=7&pid=1.7',
  'salt-black': 'https://th.bing.com/th/id/OIP.LBFCDsKvT05H3jmsN3Wv3QHaE7?w=900&h=600&c=7&r=0&o=7&pid=1.7',
  'salt-smoked-garlic': 'https://th.bing.com/th/id/OIP.4lGPbMX5oKxJ2dP_NO8aswHaEK?w=900&h=506&c=7&r=0&o=7&pid=1.7',
};
function fixCatalogProducts(list: Product[]): Product[] {
  const seen = new Set(list.map((p) => p.id));
  const missing = PRODUCTS.filter((p) => !seen.has(p.id));
  return [...list, ...missing]
    .filter((p) => !(p.price === 1500 && /khulisha flower honey/i.test(p.title)))
    .map((p) => (FIXED_IMAGES[p.id] ? { ...p, image: FIXED_IMAGES[p.id], gallery: [FIXED_IMAGES[p.id]] } : p));
}
