import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  X,
  Plus,
  Pencil,
  Package,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Sparkles,
  Award,
  TrendingUp,
} from 'lucide-react';
import { Category, Product } from '../types';
import { CATEGORIES } from '../data/products';
import {
  sanitizeSlugId,
  saveCatalogProduct,
} from '../utils/firestoreCatalog';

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
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isTrending, setIsTrending] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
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
      setImage(editingProduct.image || '');
      setDescription(editingProduct.description || '');
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsBestSeller(Boolean(editingProduct.isBestSeller));
      setIsTrending(Boolean(editingProduct.isTrending));
    } else {
      const defaultCat = categoryOptions[0];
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
      setImage(defaultCat?.image || CATEGORIES[0].image);
      setDescription('');
      setIsFeatured(false);
      setIsBestSeller(false);
      setIsTrending(false);
    }
  }, [isOpen, editingProduct, categoryOptions]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCatId: string) => {
    setCategory(nextCatId);
    // When adding a new product, automatically pick matching category photo if image hasn't been customized
    if (!isEditing) {
      const matched = categoryOptions.find((c) => c.id === nextCatId);
      const isCurrentlyPreset = categoryOptions.some((c) => c.image === image) || !image.trim();
      if (matched && isCurrentlyPreset) {
        setImage(matched.image);
      }
    }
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
          image: image.trim() || matchedCategory?.image || CATEGORIES[0].image,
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
        err instanceof Error ? err.message : 'Failed to save product to Cloud Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="admin-product-form-modal"
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Product' : 'Add New Product'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center flex-shrink-0">
              {isEditing ? <Pencil className="w-4 h-4" /> : <Plus className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold truncate">
                {isEditing ? `Edit Product — ${editingProduct?.title}` : 'Add New Product'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Saves to Cloud Firestore and updates the Paikgacha Online Shopping storefront immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
            aria-label="Close product form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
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

          {/* Row 5: Image URL + Live Preview + Preset Picker */}
          <div className="space-y-2">
            <label
              htmlFor="prod-form-image"
              className="block text-xs font-bold text-slate-700"
            >
              Product Image Path or URL *
            </label>
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {image.trim() ? (
                  <img
                    src={image}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  id="prod-form-image"
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/assets/... or https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                    Quick Coastal Photos:
                  </span>
                  {CATEGORIES.slice(0, 10).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setImage(cat.image)}
                      title={cat.name}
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
            </div>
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
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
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
