import React, { useEffect, useMemo, useState } from 'react';
import type { User as FirebaseAuthUser } from 'firebase/auth';
import {
  CheckCircle2,
  Loader2,
  LogIn,
  MessageSquare,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { OrderDetails, Product, ProductReview, UserProfile } from '../types';
import {
  fetchReviewsForProduct,
  findEligibleOrderForProductReview,
  submitCustomerProductReview,
} from '../utils/firestoreReviews';

interface ProductReviewsSectionProps {
  product: Product;
  firebaseUser?: FirebaseAuthUser | null;
  user?: UserProfile | null;
  customerOrders?: OrderDetails[];
  initialReviews?: ProductReview[];
  onOpenAuth?: () => void;
  onReviewsUpdated?: (visibleReviews: ProductReview[]) => void;
}

function formatReviewDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function isEditedReview(createdAt: string, updatedAt?: string): boolean {
  if (!updatedAt) return false;
  const createdMs = new Date(createdAt).getTime();
  const updatedMs = new Date(updatedAt).getTime();
  return Number.isFinite(createdMs) && Number.isFinite(updatedMs) && updatedMs > createdMs + 1000;
}

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({
  product,
  firebaseUser = null,
  user = null,
  customerOrders = [],
  initialReviews,
  onOpenAuth,
  onReviewsUpdated,
}) => {
  const [visibleReviews, setVisibleReviews] = useState<ProductReview[]>(() =>
    initialReviews ? initialReviews.filter((r) => !r.isHidden) : []
  );
  const [ownReview, setOwnReview] = useState<ProductReview | null>(() => {
    if (!initialReviews || !firebaseUser?.uid) return null;
    return initialReviews.find((r) => r.customerUid === firebaseUser.uid) || null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(initialReviews === undefined);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Review composer state (only usable by verified purchasers)
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>('');
  const [isEditingExisting, setIsEditingExisting] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (initialReviews !== undefined) {
      setVisibleReviews(initialReviews.filter((r) => !r.isHidden));
      setOwnReview(
        firebaseUser?.uid
          ? initialReviews.find((r) => r.customerUid === firebaseUser.uid) || null
          : null
      );
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsEditingExisting(false);

    void fetchReviewsForProduct(product.id, firebaseUser)
      .then(({ visibleReviews: loadedVisible, ownReview: loadedOwn }) => {
        if (!cancelled) {
          setVisibleReviews(loadedVisible);
          setOwnReview(loadedOwn);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Unable to load customer reviews right now.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [product.id, firebaseUser?.uid, initialReviews]);

  const realReviewStats = useMemo(() => {
    if (visibleReviews.length === 0) {
      return { count: 0, average: 0 };
    }
    const sum = visibleReviews.reduce((acc, r) => acc + r.rating, 0);
    return {
      count: visibleReviews.length,
      average: Math.round((sum / visibleReviews.length) * 10) / 10,
    };
  }, [visibleReviews]);

  const isVerifiedGoogleCustomer = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      user &&
      user.authProvider === 'google' &&
      user.uid === firebaseUser.uid
  );

  const eligibleOrder = useMemo(
    () =>
      isVerifiedGoogleCustomer
        ? findEligibleOrderForProductReview(product.id, customerOrders)
        : null,
    [isVerifiedGoogleCustomer, product.id, customerOrders]
  );

  const canWriteOrEditReview = isVerifiedGoogleCustomer && Boolean(eligibleOrder || ownReview);

  // Pre-fill composer whenever the author's existing review is found or opened for edit
  useEffect(() => {
    if (ownReview) {
      setRating(ownReview.rating);
      setReviewText(ownReview.text);
    } else {
      setRating(5);
      setReviewText('');
    }
  }, [ownReview?.reviewId, ownReview?.rating, ownReview?.text, product.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !canWriteOrEditReview) return;

    const cleanText = reviewText.trim();
    if (cleanText.length < 3) {
      setSubmitError('Please write at least 3 characters describing your experience.');
      return;
    }

    const verifiedOrderId = eligibleOrder?.orderId || ownReview?.orderId || '';
    if (!verifiedOrderId) {
      setSubmitError('A verified purchase order is required to submit a review.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const saved = await submitCustomerProductReview({
        firebaseUser,
        userProfile: user,
        productId: product.id,
        orderId: verifiedOrderId,
        rating,
        text: cleanText,
        existingReview: ownReview,
      });

      setOwnReview(saved);
      const nextVisible = saved.isHidden
        ? visibleReviews.filter((r) => r.reviewId !== saved.reviewId)
        : [saved, ...visibleReviews.filter((r) => r.reviewId !== saved.reviewId)].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      setVisibleReviews(nextVisible);
      setIsEditingExisting(false);
      setSubmitSuccess(
        ownReview
          ? 'Your verified review has been updated.'
          : 'Thank you! Your verified review has been published.'
      );
      onReviewsUpdated?.(nextVisible);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save your review right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStarValue = hoverRating || rating;

  return (
    <section
      id="product-reviews-section"
      aria-label="Customer Reviews"
      className="p-5 sm:p-6 bg-white border-t border-slate-200/80 space-y-4"
    >
      {/* Header & Real-Only Aggregate Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-700" />
            <span>Verified Customer Reviews · গ্রাহক রিভিউ</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            100% authentic reviews submitted only by verified Paikgacha Online Shopping buyers.
          </p>
        </div>

        {realReviewStats.count > 0 ? (
          <div
            id="reviews-real-aggregate-badge"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 self-start sm:self-auto"
          >
            <div className="flex items-center gap-0.5 text-amber-500">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            </div>
            <span className="text-sm font-black text-slate-900">
              {realReviewStats.average.toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-600">
              ({realReviewStats.count}{' '}
              {realReviewStats.count === 1 ? 'verified review' : 'verified reviews'})
            </span>
          </div>
        ) : (
          <span
            id="reviews-zero-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold self-start sm:self-auto"
          >
            No reviews yet
          </span>
        )}
      </div>

      {/* Review Composer OR Honest Guest / Non-Purchaser Prompt */}
      {canWriteOrEditReview ? (
        <div
          id="verified-review-composer-card"
          className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-extrabold">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified Purchase</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-900 font-mono">
                Order {eligibleOrder?.orderId || ownReview?.orderId}
              </span>
            </div>

            {ownReview && !isEditingExisting && (
              <button
                id="edit-own-review-btn"
                type="button"
                onClick={() => {
                  setIsEditingExisting(true);
                  setSubmitSuccess(null);
                  setSubmitError(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit Your Review</span>
              </button>
            )}
          </div>

          {ownReview?.isHidden && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
              Your review is currently hidden from public view by store moderation.
            </div>
          )}

          {submitSuccess && (
            <div
              id="review-submit-success"
              className="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{submitSuccess}</span>
            </div>
          )}

          {submitError && (
            <div
              id="review-submit-error"
              role="alert"
              className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
            >
              {submitError}
            </div>
          )}

          {(!ownReview || isEditingExisting) && (
            <form
              id="customer-review-form"
              onSubmit={(e) => void handleSubmitReview(e)}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800">
                  {ownReview ? 'Update Your Rating:' : 'Rate This Product:'}
                </label>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      id={`review-star-${starVal}`}
                      type="button"
                      role="radio"
                      aria-checked={rating === starVal}
                      aria-label={`${starVal} ${starVal === 1 ? 'star' : 'stars'}`}
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(starVal)}
                      className="p-1 rounded-lg hover:bg-amber-100/70 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          starVal <= activeStarValue
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-1.5 text-xs font-extrabold text-slate-700">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="review-text-input" className="sr-only">
                  Write your review
                </label>
                <textarea
                  id="review-text-input"
                  rows={3}
                  minLength={3}
                  maxLength={1000}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your honest experience about freshness, packaging, taste, or delivery (Bangla or English)..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                />
                <div className="flex items-center justify-between mt-1 text-[10px] text-slate-500">
                  <span>One review per customer per product (editable anytime).</span>
                  <span>{reviewText.trim().length}/1000</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="review-submit-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Review...</span>
                    </>
                  ) : (
                    <span>{ownReview ? 'Save Updated Review' : 'Submit Verified Review'}</span>
                  )}
                </button>

                {ownReview && isEditingExisting && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingExisting(false);
                      setRating(ownReview.rating);
                      setReviewText(ownReview.text);
                      setSubmitError(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      ) : !isVerifiedGoogleCustomer ? (
        <div
          id="reviews-signin-prompt"
          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">Bought this product?</strong> Sign in with your
              Google customer account to write a verified purchase review.
            </span>
          </div>
          {onOpenAuth && (
            <button
              id="reviews-prompt-signin-btn"
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In to Review</span>
            </button>
          )}
        </div>
      ) : (
        <div
          id="reviews-purchase-required-prompt"
          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-600"
        >
          <ShoppingBag className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-800">Verified Purchase Only:</strong> You can submit a
            review for this item once you have placed an order for it with this account.
          </span>
        </div>
      )}

      {/* Live Reviews List OR Honest Empty State */}
      {isLoading ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Loading verified customer reviews...</span>
        </div>
      ) : loadError ? (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {loadError}
        </div>
      ) : visibleReviews.length === 0 ? (
        <div
          id="reviews-empty-state"
          className="py-7 px-4 rounded-2xl bg-slate-50/90 border border-dashed border-slate-200 text-center space-y-1.5"
        >
          <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs sm:text-sm font-bold text-slate-800">
            No reviews yet — be the first to review after your purchase
          </p>
          <p className="text-[11px] text-slate-500">
            এখনো কোনো রিভিউ নেই — এই পণ্যটি অর্ডার করার পর আপনার অভিজ্ঞতা শেয়ার করুন।
          </p>
        </div>
      ) : (
        <div id="product-reviews-list" className="space-y-3">
          {visibleReviews.map((review) => (
            <article
              key={review.reviewId}
              id={`review-item-${review.reviewId}`}
              className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {review.customerPhotoUrl ? (
                    <img
                      src={review.customerPhotoUrl}
                      alt={review.customerName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-emerald-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {review.customerName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-slate-900 truncate">
                        {review.customerName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-700" />
                          <span>Verified Purchase</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`Rated ${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3 h-3 ${
                              n <= review.rating
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {formatReviewDate(review.createdAt)}
                        {isEditedReview(review.createdAt, review.updatedAt) ? ' · Edited' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {review.text}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
