import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  db,
  handleFirestoreError,
  isAdmin,
  OperationType,
} from '../firebase';
import {
  OrderDetails,
  ProductReview,
  ProductReviewAggregate,
  UserProfile,
} from '../types';

const REVIEWS_COLLECTION = 'reviews';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Date().toISOString();
}

function mapReviewDoc(id: string, raw: Record<string, unknown>): ProductReview {
  const orderId = typeof raw.orderId === 'string' ? raw.orderId : '';
  return {
    reviewId: typeof raw.reviewId === 'string' ? raw.reviewId : id,
    productId: typeof raw.productId === 'string' ? raw.productId : '',
    customerUid: typeof raw.customerUid === 'string' ? raw.customerUid : '',
    customerName: typeof raw.customerName === 'string' ? raw.customerName : 'Verified Customer',
    customerPhotoUrl:
      typeof raw.customerPhotoUrl === 'string' && raw.customerPhotoUrl.trim()
        ? raw.customerPhotoUrl.trim()
        : undefined,
    orderId,
    rating:
      typeof raw.rating === 'number' && Number.isFinite(raw.rating)
        ? Math.min(5, Math.max(1, Math.round(raw.rating)))
        : 5,
    text: typeof raw.text === 'string' ? raw.text : '',
    // Derived strictly from server-verified orderId presence (customers cannot forge this flag)
    verifiedPurchase: /^POS-[A-Za-z0-9_-]+$/.test(orderId),
    isHidden: Boolean(raw.isHidden),
    moderatedByEmail:
      typeof raw.moderatedByEmail === 'string' ? raw.moderatedByEmail : undefined,
    moderatedAt: raw.moderatedAt ? timestampToIso(raw.moderatedAt) : undefined,
    createdAt: timestampToIso(raw.createdAt),
    updatedAt: raw.updatedAt ? timestampToIso(raw.updatedAt) : undefined,
  };
}

/**
 * Builds the deterministic document ID enforcing one review per customer per product.
 */
export function buildReviewDocumentId(productId: string, customerUid: string): string {
  return `${productId}__${customerUid}`;
}

/**
 * Checks whether a signed-in customer has an eligible real order containing `productId`.
 * Prefers Delivered orders first, otherwise falls back to any real non-cancelled/non-returned order.
 */
export function findEligibleOrderForProductReview(
  productId: string,
  customerOrders: OrderDetails[]
): OrderDetails | null {
  if (!productId || !Array.isArray(customerOrders) || customerOrders.length === 0) {
    return null;
  }

  const matchingOrders = customerOrders.filter((order) => {
    if (!order || !order.orderId || !/^POS-[A-Za-z0-9_-]+$/.test(order.orderId)) return false;
    if (order.status === 'Cancelled' || order.status === 'Returned') return false;
    return Array.isArray(order.items) && order.items.some((item) => item.product?.id === productId);
  });

  if (matchingOrders.length === 0) return null;

  const deliveredOrder = matchingOrders.find((order) => order.status === 'Delivered');
  return deliveredOrder || matchingOrders[0];
}

/**
 * Computes real per-product rating averages and review counts strictly from visible real reviews.
 */
export function computeReviewAggregates(
  reviews: ProductReview[]
): Record<string, ProductReviewAggregate> {
  const sums: Record<string, { total: number; count: number }> = {};

  for (const rev of reviews) {
    if (rev.isHidden || !rev.productId) continue;
    const clamped = Math.min(5, Math.max(1, Math.round(rev.rating)));
    if (!sums[rev.productId]) {
      sums[rev.productId] = { total: 0, count: 0 };
    }
    sums[rev.productId].total += clamped;
    sums[rev.productId].count += 1;
  }

  const result: Record<string, ProductReviewAggregate> = {};
  for (const [productId, stat] of Object.entries(sums)) {
    if (stat.count > 0) {
      result[productId] = {
        averageRating: Number((stat.total / stat.count).toFixed(1)),
        reviewCount: stat.count,
      };
    }
  }
  return result;
}

/**
 * Loads all currently visible real reviews for storefront display and aggregates (bounded query).
 */
export async function fetchVisibleStorefrontReviews(): Promise<ProductReview[]> {
  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where('isHidden', '==', false),
      limit(300)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((r) => !r.isHidden)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    // Public catalog should still render honestly with 0 reviews if offline or unreachable
    try {
      handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
    } catch {
      // logged safely
    }
    return [];
  }
}

/**
 * Loads visible reviews for a specific product plus the signed-in author's own review (even if hidden by admin).
 */
export async function fetchReviewsForProduct(
  productId: string,
  firebaseUser?: User | null
): Promise<{ visibleReviews: ProductReview[]; ownReview: ProductReview | null }> {
  let visibleReviews: ProductReview[] = [];
  let ownReview: ProductReview | null = null;

  try {
    const q = query(
      collection(db, REVIEWS_COLLECTION),
      where('productId', '==', productId),
      where('isHidden', '==', false),
      limit(100)
    );
    const snap = await getDocs(q);
    visibleReviews = snap.docs
      .map((docSnap) => mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((r) => !r.isHidden)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    visibleReviews = [];
  }

  if (firebaseUser && firebaseUser.emailVerified && !firebaseUser.isAnonymous) {
    const ownFromVisible = visibleReviews.find((r) => r.customerUid === firebaseUser.uid) || null;
    if (ownFromVisible) {
      ownReview = ownFromVisible;
    } else {
      try {
        const ownDocId = buildReviewDocumentId(productId, firebaseUser.uid);
        const ownSnap = await getDoc(doc(db, REVIEWS_COLLECTION, ownDocId));
        if (ownSnap.exists()) {
          ownReview = mapReviewDoc(ownSnap.id, ownSnap.data() as Record<string, unknown>);
        }
      } catch {
        // Not created yet or offline
      }
    }
  }

  return { visibleReviews, ownReview };
}

/**
 * Creates or edits the authenticated customer's own verified-purchase review for a product.
 * Enforces deterministic one-review-per-customer-per-product ID and never writes admin/moderation fields.
 */
export async function submitCustomerProductReview(params: {
  firebaseUser: User;
  userProfile: UserProfile | null;
  productId: string;
  orderId: string;
  rating: number;
  text: string;
  existingReview: ProductReview | null;
}): Promise<ProductReview> {
  const { firebaseUser, userProfile, productId, orderId, rating, text, existingReview } = params;

  if (!firebaseUser || !firebaseUser.emailVerified || firebaseUser.isAnonymous) {
    throw new Error('Please sign in with your verified Google account to submit a review.');
  }

  const cleanText = text.trim().slice(0, 1000);
  if (cleanText.length < 3) {
    throw new Error('Please write at least 3 characters for your review.');
  }

  const cleanRating = Math.min(5, Math.max(1, Math.round(rating)));
  const reviewId = buildReviewDocumentId(productId, firebaseUser.uid);
  const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
  const path = `${REVIEWS_COLLECTION}/${reviewId}`;

  const customerName = (
    userProfile?.name?.trim() ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Verified Customer'
  ).slice(0, 120);

  const customerPhotoUrl = (userProfile?.photoUrl || firebaseUser.photoURL || '').trim().slice(0, 1000);

  try {
    if (existingReview) {
      const updatePayload: Record<string, unknown> = {
        rating: cleanRating,
        text: cleanText,
        customerName,
        updatedAt: serverTimestamp(),
      };
      if (customerPhotoUrl) {
        updatePayload.customerPhotoUrl = customerPhotoUrl;
      }
      await updateDoc(reviewRef, updatePayload);
      return {
        ...existingReview,
        rating: cleanRating,
        text: cleanText,
        customerName,
        customerPhotoUrl: customerPhotoUrl || existingReview.customerPhotoUrl,
        updatedAt: new Date().toISOString(),
      };
    }

    const createPayload: Record<string, unknown> = {
      reviewId,
      productId,
      customerUid: firebaseUser.uid,
      customerName,
      orderId,
      rating: cleanRating,
      text: cleanText,
      isHidden: false,
      createdAt: serverTimestamp(),
    };
    if (customerPhotoUrl) {
      createPayload.customerPhotoUrl = customerPhotoUrl;
    }

    await setDoc(reviewRef, createPayload);

    return {
      reviewId,
      productId,
      customerUid: firebaseUser.uid,
      customerName,
      customerPhotoUrl: customerPhotoUrl || undefined,
      orderId,
      rating: cleanRating,
      text: cleanText,
      verifiedPurchase: true,
      isHidden: false,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, existingReview ? OperationType.UPDATE : OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Fetches all reviews (visible + hidden) for Master/Super Admin moderation.
 */
export async function fetchAllReviewsForAdmin(firebaseUser: User | null): Promise<ProductReview[]> {
  if (!isAdmin(firebaseUser)) {
    throw new Error('Access denied: Review moderation is restricted to authorized administrators.');
  }

  try {
    const q = query(collection(db, REVIEWS_COLLECTION), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
    throw error;
  }
}

/**
 * Master Admin / Super Admin action to hide or unhide a customer review.
 */
export async function setReviewHiddenByAdmin(
  firebaseUser: User | null,
  review: ProductReview,
  nextHidden: boolean
): Promise<ProductReview> {
  if (!isAdmin(firebaseUser) || !firebaseUser?.email) {
    throw new Error('Access denied: Only authorized admins can moderate reviews.');
  }

  const path = `${REVIEWS_COLLECTION}/${review.reviewId}`;
  try {
    const reviewRef = doc(db, REVIEWS_COLLECTION, review.reviewId);
    const adminEmail = firebaseUser.email.toLowerCase();
    await updateDoc(reviewRef, {
      isHidden: nextHidden,
      moderatedByEmail: adminEmail,
      moderatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const nowIso = new Date().toISOString();
    return {
      ...review,
      isHidden: nextHidden,
      moderatedByEmail: adminEmail,
      moderatedAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}
