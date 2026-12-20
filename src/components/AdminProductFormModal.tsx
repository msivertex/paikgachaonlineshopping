import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  X,
  ArrowLeft,
  Plus,
  Pencil,
  Package,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Sparkles,
  Award,
  TrendingUp,
  Upload,
  Trash2,
  Star,
  CheckCircle2,
  Video,
} from 'lucide-react';
import { Category, Product } from '../types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { CATEGORIES } from '../data/products';
import {
  sanitizeSlugId,
  saveCatalogProduct,
} from '../utils/firestoreCatalog';
import {
  deleteCloudinaryImageByToken,
  uploadProductImageToCloudinary,
} from '../utils/cloudinaryUpload';
import { isSafeAssetUrl } from '../utils/supabaseProducts';
import {
  handleProductImageError,
  resolveProductGalleryUrls,
  resolveProductImageUrl,
  sanitizeImageUrlForStorage,
} from '../utils/productImages';

interface AdminProductFormModalProps {
  isOpen: boolean;
  firebaseUser: User;
  categories: Category[];
  editingProduct: Product | null;
  onClose: () => void;
  onSaved: (savedProduct: Product) => void;
}

export const AdminProductFormModal: React.FC<AdminProductFormModalProps> = ({
  isOpen,
  firebaseUser,
  categories,
  editingProduct,
  onClose,
  onSaved,
}) => {
  const isEditing = Boolean(editingProduct);
  const categoryOptions = categories.length > 0 ? categories : CATEGORIES;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [productId, setProductId] = useState('');
  const [title, setTitle] = useState('');
  const [banglaTitle, setBanglaTitle] = useState('');
  const [category, setCategory] = useState<string>(categoryOptions[0]?.id || 'sundarbans-honey');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [unit, setUnit] = useState('');
  const [stockCount, setStockCount] = useState('50');
  const [origin, setOrigin] = useState('');
  const [shelfLife, setShelfLife] = useState('');
  const [image, setImage] = useState('');
  const [gallery, setGallery] = useState<string[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isTrending, setIsTrending] = useState(false);

  const [deleteTokensByUrl, setDeleteTokensByUrl] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setUploadStatus(null);
    setManualImageUrl('');
    setDeleteTokensByUrl({});

    if (editingProduct) {
      setProductId(editingProduct.id);
      setTitle(editingProduct.title);
      setBanglaTitle(editingProduct.banglaTitle || '');
      setCategory(editingProduct.category || categoryOptions[0]?.id || 'sundarbans-honey');
      setPrice(String(editingProduct.price));
      setOriginalPrice(
        editingProduct.originalPrice && editingProduct.originalPrice > 0
          ? String(editingProduct.originalPrice)
          : ''
      );
      setUnit(editingProduct.unit || '');
      setStockCount(String(editingProduct.stockCount));
      setOrigin(editingProduct.origin || '');
      setShelfLife(editingProduct.shelfLife || '');
      const cover = resolveProductImageUrl(editingProduct.image, editingProduct);
      const initialGallery = resolveProductGalleryUrls(
        editingProduct.gallery,
        cover,
        editingProduct
      );
      setImage(cover || initialGallery[0] || '');
      setGallery(initialGallery);
      setVideoUrl(editingProduct.videoUrl || '');
      setDescription(editingProduct.description || '');
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsBestSeller(Boolean(editingProduct.isBestSeller));
      setIsTrending(Boolean(editingProduct.isTrending));
    } else {
      const defaultCat = categoryOptions[0];
      const defaultCover = defaultCat?.image || CATEGORIES[0].image;
      setProductId('');
      setTitle('');
      setBanglaTitle('');
      setCategory(defaultCat?.id || 'sundarbans-honey');
      setPrice('');
      setOriginalPrice('');
      setUnit('500g Pack');
      setStockCount('50');
      setOrigin('Paikgacha, Khulna');
      setShelfLife('6 Months');
      setImage(defaultCover);
      setGallery(defaultCover ? [defaultCover] : []);
      setVideoUrl('');
      setDescription('');
      setIsFeatured(false);
      setIsBestSeller(false);
      setIsTrending(false);
    }
  }, [isOpen, editingProduct, categoryOptions]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCatId: string) => {
    setCategory(nextCatId);
    if (!isEditing) {
      const matched = categoryOptions.find((c) => c.id === nextCatId);
      const isOnlyPreset =
        gallery.length <= 1 &&
        (gallery.length === 0 || categoryOptions.some((c) => c.image === gallery[0]));
      if (matched && isOnlyPreset) {
        const cleanCatImg = sanitizeImageUrlForStorage(matched.image, { category: nextCatId });
        setImage(cleanCatImg);
        setGallery([cleanCatImg]);
      }
    }
  };

  const handleCloudinaryFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from<File>(e.target.files) : [];
    if (files.length === 0) return;

    setError(null);
    setUploadStatus(null);
    setIsUploading(true);

    const uploadedUrls: string[] = [];
    const newTokens: Record<string, string> = {};

    try {
      for (const file of files) {
        const result = await uploadProductImageToCloudinary(file);
        uploadedUrls.push(result.secureUrl);
        if (result.deleteToken) {
          newTokens[result.secureUrl] = result.deleteToken;
        }
      }

      if (uploadedUrls.length > 0) {
        setDeleteTokensByUrl((prev) => ({ ...prev, ...newTokens }));
        setGallery((prev) => {
          const next = [...prev];
          for (const url of uploadedUrls) {
            if (!next.includes(url)) {
              next.push(url);
            }
          }
          return next;
        });

        // If current cover is empty or still a default placeholder while adding, promote first uploaded photo to cover
        const isCurrentCoverDefault =
          !image.trim() || (!isEditing && categoryOptions.some((c) => c.image === image));
        if (isCurrentCoverDefault) {
          setImage(uploadedUrls[0]);
        }

        setUploadStatus(
          `Uploaded ${uploadedUrls.length} image${uploadedUrls.length === 1 ? '' : 's'} to Cloudinary.`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Cloudinary image upload failed.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSetCover = (targetUrl: string) => {
    setImage(targetUrl);
    setGallery((prev) => {
      const filtered = prev.filter((u) => u !== targetUrl);
      return [targetUrl, ...filtered];
    });
  };

  const handleRemoveImage = (targetUrl: string) => {
    const token = deleteTokensByUrl[targetUrl];
    if (token) {
      void deleteCloudinaryImageByToken(token);
      setDeleteTokensByUrl((prev) => {
        const copy = { ...prev };
        delete copy[targetUrl];
        return copy;
      });
    }

    setGallery((prev) => {
      const remaining = prev.filter((u) => u !== targetUrl);
      if (image === targetUrl) {
        setImage(remaining[0] || '');
      }
      return remaining;
    });
  };

  const handleAddManualImageUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (!isSafeAssetUrl(trimmed)) {
      setError('Image URL must be a valid https:// URL or relative /assets/... path.');
      return;
    }
    setError(null);
    setGallery((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    if (!image.trim()) {
      setImage(trimmed);
    }
    setManualImageUrl('');
  };

  const handleSelectPresetImage = (presetUrl: string) => {
    setImage(presetUrl);
    setGallery((prev) => {
      const without = prev.filter((u) => u !== presetUrl);
      return [presetUrl, ...without];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    const parsedOriginalPrice = originalPrice.trim() ? Number(originalPrice) : undefined;
    const parsedStock = Number(stockCount);

    if (!title.trim()) {
      setError('Product title is required.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price in BDT (৳).');
      return;
    }
    if (
      parsedOriginalPrice !== undefined &&
      (Number.isNaN(parsedOriginalPrice) || parsedOriginalPrice < 0)
    ) {
      setError('Please enter a valid original price or leave it blank.');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setError('Please enter a valid stock count (0 or higher).');
      return;
    }

    const coverImage = image.trim() || gallery[0] || '';
    if (!coverImage || !isSafeAssetUrl(coverImage)) {
      setError('Please upload or select at least one valid product cover image.');
      return;
    }

    if (videoUrl.trim() && !isSafeAssetUrl(videoUrl.trim())) {
      setError('Video URL must be a valid https:// URL.');
      return;
    }

    const finalGallery = gallery.includes(coverImage)
      ? [coverImage, ...gallery.filter((u) => u !== coverImage)]
      : [coverImage, ...gallery];

    const resolvedId = isEditing
      ? editingProduct!.id
      : sanitizeSlugId(productId.trim() || `${title.trim()}-${Date.now().toString(36)}`);

    if (!resolvedId) {
      setError('Could not generate a valid Product ID. Please use letters and numbers.');
      return;
    }

    const matchedCategory = categoryOptions.find((c) => c.id === category);

    setIsSaving(true);
    try {
      const saved = await saveCatalogProduct(
        firebaseUser,
        {
          id: resolvedId,
          title: title.trim(),
          banglaTitle: banglaTitle.trim() || title.trim(),
          category,
          categoryName: matchedCategory?.name || editingProduct?.categoryName || category,
          price: parsedPrice,
          originalPrice: parsedOriginalPrice,
          unit: unit.trim() || 'Standard Pack',
          stockCount: Math.floor(parsedStock),
          description: description.trim(),
          image: coverImage,
          gallery: finalGallery,
          videoUrl: videoUrl.trim() || undefined,
          origin: origin.trim() || 'Paikgacha, Khulna',
          shelfLife: shelfLife.trim() || '6 Months',
          isFeatured,
          isBestSeller,
          isTrending,
        },
        editingProduct
      );
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save product to Supabase.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="admin-product-form-modal"
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Product' : 'Add New Product'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 shrink-0 bg-slate-950 text-white px-3.5 sm:px-5 py-3 sm:py-4 flex items-center justify-between gap-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Back to Command Center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 items-center justify-center flex-shrink-0">
              {isEditing ? <Pencil className="w-4 h-4" /> : <Plus className="w-5 h-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-base font-extrabold break-words line-clamp-1">
                {isEditing ? `Edit Product — ${editingProduct?.title}` : 'Add New Product'}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Saves to Supabase POS &amp; updates storefront live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close product form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: English & Bangla Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-form-title"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Product Title (English) *
              </label>
              <input
                id="prod-form-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sundarbans Raw Khalisha Honey"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="prod-form-bangla-title"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Bangla Title (বাংলা নাম) *
              </label>
              <input
                id="prod-form-bangla-title"
                type="text"
                required
                value={banglaTitle}
                onChange={(e) => setBanglaTitle(e.target.value)}
                placeholder="যেমন: সুন্দরবনের খাঁটি খলিশা মধু"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Row 2: Category & Product ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-form-category"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Category *
              </label>
              <select
                id="prod-form-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-emerald-600"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-form-id"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Product Slug / ID {isEditing ? '(Locked)' : '(Auto if blank)'}
              </label>
              <input
                id="prod-form-id"
                type="text"
                value={productId}
                disabled={isEditing}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="e.g. khalisha-honey-500g"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Row 3: Price, Original Price, Unit, Stock */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="prod-form-price"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Price (৳) *
              </label>
              <input
                id="prod-form-price"
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="680"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="prod-form-original-price"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Original Price (৳)
              </label>
              <input
                id="prod-form-original-price"
                type="number"
                min={0}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="850"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="prod-form-unit"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Unit / Pack Size *
              </label>
              <input
                id="prod-form-unit"
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="500g Glass Jar"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="prod-form-stock"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Stock Count *
              </label>
              <input
                id="prod-form-stock"
                type="number"
                required
                min={0}
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                placeholder="45"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Row 4: Origin & Shelf Life */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-form-origin"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Coastal Origin *
              </label>
              <input
                id="prod-form-origin"
                type="text"
                required
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Sundarbans / Paikgacha, Khulna"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="prod-form-shelflife"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Shelf Life *
              </label>
              <input
                id="prod-form-shelflife"
                type="text"
                required
                value={shelfLife}
                onChange={(e) => setShelfLife(e.target.value)}
                placeholder="e.g. 12 Months"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Row 5: Cloudinary Unsigned Uploads + Gallery Manager (Set Cover / Delete) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-700" />
                  <span>Product Images &amp; Gallery (Cloudinary Upload)</span>
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Upload photos directly to Cloudinary (folder: paikgacha/products), set cover image, or remove images.
                </p>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  id="prod-form-cloudinary-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  multiple
                  onChange={handleCloudinaryFilesSelected}
                  className="hidden"
                />
                <button
                  id="prod-form-cloudinary-upload-btn"
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload to Cloudinary</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {uploadStatus && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>{uploadStatus}</span>
              </div>
            )}

            {/* Gallery Thumbnails Grid with Cover Badge, Set Cover, and Delete */}
            {gallery.length > 0 ? (
              <div
                id="prod-form-gallery-grid"
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
              >
                {gallery.map((url, idx) => {
                  const isCover = image === url;
                  return (
                    <div
                      key={`${url}-${idx}`}
                      className={`rounded-xl overflow-hidden border-2 bg-white flex flex-col justify-between transition-all ${
                        isCover
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="relative h-24 bg-slate-100">
                        <img
                          src={resolveProductImageUrl(url, { id: productId, title, category })}
                          alt={`Product photo ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          onError={(e) =>
                            handleProductImageError(e, { id: productId, title, category })
                          }
                          className="w-full h-full object-cover"
                        />
                        {isCover && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9px] font-extrabold uppercase tracking-wider flex items-center gap-0.5 shadow-xs">
                            <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                            Cover
                          </span>
                        )}
                      </div>

                      <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-slate-100">
                        {isCover ? (
                          <span className="text-[10px] font-bold text-emerald-800 px-1">
                            Main Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetCover(url)}
                            className="flex-1 px-1.5 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 text-[10px] font-bold transition-colors cursor-pointer"
                            title="Set as main cover image"
                          >
                            Set Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(url)}
                          className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                          title="Delete / remove image"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-5 px-3 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500 bg-white">
                No product images selected yet. Upload photos with Cloudinary or paste an image URL below.
              </div>
            )}

            {/* Add Image URL manually + Quick Coastal Photo Presets */}
            <div className="flex gap-2">
              <input
                id="prod-form-image"
                type="text"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste an image URL (https://...) and click Add"
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
              />
              <button
                type="button"
                onClick={handleAddManualImageUrl}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Add URL
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                Quick Coastal Photos:
              </span>
              {CATEGORIES.slice(0, 10).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectPresetImage(cat.image)}
                  title={`Use ${cat.name} photo`}
                  className={`w-7 h-7 rounded-md overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all ${
                    image === cat.image
                      ? 'border-emerald-600 ring-1 ring-emerald-500'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Optional Product Video URL */}
          <div>
            <label
              htmlFor="prod-form-video"
              className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5"
            >
              <Video className="w-3.5 h-3.5 text-slate-500" />
              <span>Product Video URL (Optional)</span>
            </label>
            <input
              id="prod-form-video"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Row 6: Description */}
          <div>
            <label
              htmlFor="prod-form-description"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              Description *
            </label>
            <textarea
              id="prod-form-description"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the harvest origin, purity, taste, and packaging details..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 resize-y"
            />
          </div>

          {/* Row 7: Badges (Featured / Best Seller / Trending) */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-extrabold text-slate-800 block">
              Storefront Highlight Badges
            </span>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer hover:border-emerald-400">
                <input
                  id="prod-form-featured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-emerald-700 w-3.5 h-3.5"
                />
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>Featured</span>
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer hover:border-amber-400">
                <input
                  id="prod-form-bestseller"
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="accent-amber-600 w-3.5 h-3.5"
                />
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Best Seller</span>
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer hover:border-rose-400">
                <input
                  id="prod-form-trending"
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="accent-rose-600 w-3.5 h-3.5"
                />
                <TrendingUp className="w-3.5 h-3.5 text-rose-600" />
                <span>Trending</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="prod-form-submit-btn"
              type="submit"
              disabled={isSaving || isUploading}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to Supabase...</span>
                </>
              ) : (
                <>
                  <Package className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Save Product Changes' : 'Create Product'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
