import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { X, Plus, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { createAdminProductInventory } from '../utils/firestoreOrders';

interface AdminAddProductModalProps {
  isOpen: boolean;
  firebaseUser: User;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export const AdminAddProductModal: React.FC<AdminAddProductModalProps> = ({
  isOpen,
  firebaseUser,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState('');
  const [productId, setProductId] = useState('');
  const [categoryId, setCategoryId] = useState(CATEGORIES[0]?.id || 'sundarbans-honey');
  const [price, setPrice] = useState('');
  const [stockCount, setStockCount] = useState('25');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const generateSlug = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!productId || productId === generateSlug(title)) {
      setProductId(generateSlug(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedSuccess(null);

    const resolvedId = (productId.trim() || generateSlug(title)).trim();
    const numericPrice = Number(price);
    const numericStock = Number(stockCount);

    if (!title.trim()) {
      setErrorMsg('Please enter a product title.');
      return;
    }
    if (!resolvedId) {
      setErrorMsg('Please provide a valid alphanumeric Product ID / SKU.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Please enter a valid price in BDT (৳).');
      return;
    }
    if (Number.isNaN(numericStock) || numericStock < 0) {
      setErrorMsg('Please enter a valid stock count (0 or more).');
      return;
    }

    setIsSaving(true);
    try {
      await createAdminProductInventory(firebaseUser, {
        productId: resolvedId,
        title: title.trim(),
        price: numericPrice,
        stockCount: numericStock,
      });
      setSavedSuccess(`Saved "${title.trim()}" (${resolvedId}) to Firestore inventory.`);
      await onSaved();
      setTitle('');
      setProductId('');
      setPrice('');
      setStockCount('25');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to save product record to Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="admin-add-product-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-add-product-title"
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 id="admin-add-product-title" className="text-base font-extrabold tracking-tight">
              Add New Product Record
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Save inventory pricing &amp; stock to Cloud Firestore
            </p>
          </div>
          <button
            id="close-add-product-modal-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close Add Product Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {savedSuccess && (
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>{savedSuccess}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-new-product-title"
              className="block text-xs font-bold text-slate-700"
            >
              Product Title
            </label>
            <input
              id="admin-new-product-title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., Sundarbans Raw Kholisha Honey (500g)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-product-id"
                className="block text-xs font-bold text-slate-700"
              >
                Product SKU / ID
              </label>
              <input
                id="admin-new-product-id"
                type="text"
                required
                maxLength={128}
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="kholisha-honey-500g"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-product-category"
                className="block text-xs font-bold text-slate-700"
              >
                Category
              </label>
              <select
                id="admin-new-product-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value as typeof categoryId)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:border-emerald-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-product-price"
                className="block text-xs font-bold text-slate-700"
              >
                Price (BDT ৳)
              </label>
              <input
                id="admin-new-product-price"
                type="number"
                min={1}
                max={1000000}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="650"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-product-stock"
                className="block text-xs font-bold text-slate-700"
              >
                Stock Quantity
              </label>
              <input
                id="admin-new-product-stock"
                type="number"
                min={0}
                max={100000}
                required
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                placeholder="25"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="admin-save-product-btn"
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Product</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
