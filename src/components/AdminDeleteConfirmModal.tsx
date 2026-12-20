import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { Trash2, AlertTriangle, X, Loader2, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { deleteCatalogProduct } from '../utils/firestoreCatalog';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';

interface AdminDeleteConfirmModalProps {
  product: Product | null;
  firebaseUser: User;
  onClose: () => void;
  onDeleted: (productId: string) => void;
}

export const AdminDeleteConfirmModal: React.FC<AdminDeleteConfirmModalProps> = ({
  product,
  firebaseUser,
  onClose,
  onDeleted,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!product) return null;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteCatalogProduct(firebaseUser, product);
      onDeleted(product.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete product from Supabase.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      id="admin-delete-confirm-modal"
      className="fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Product Deletion"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-rose-950">Delete Product</h2>
              <p className="text-[11px] text-rose-700">
                This removes the item from the storefront catalog.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
            aria-label="Cancel deletion"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <img
              src={resolveProductImageUrl(product.image, product)}
              alt={product.title}
              referrerPolicy="no-referrer"
              onError={(e) => handleProductImageError(e, product)}
              className="w-12 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-900 truncate">{product.title}</p>
              <p className="text-[11px] text-slate-500 truncate">{product.banglaTitle}</p>
              <p className="text-[11px] font-mono font-bold text-emerald-700 mt-0.5">
                ৳{product.price} · {product.unit} · Stock: {product.stockCount}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to delete <strong className="text-slate-900">{product.title}</strong>?
            It will disappear from the storefront immediately.
          </p>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="admin-confirm-delete-btn"
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Product</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
