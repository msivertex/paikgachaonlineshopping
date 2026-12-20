import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  X,
  ArrowLeft,
  Plus,
  Pencil,
  Layers,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { Category } from '../types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { CATEGORIES } from '../data/products';
import {
  sanitizeSlugId,
  saveCatalogCategory,
} from '../utils/firestoreCatalog';

const ICON_OPTIONS = [
  'Sparkles',
  'Fish',
  'Flame',
  'Cookie',
  'Layers',
  'Wheat',
  'Milk',
  'Utensils',
  'Pottery',
  'Sprout',
  'CupSoda',
  'Gem',
  'Leaf',
];

const COLOR_OPTIONS = [
  { value: 'emerald', label: 'Emerald Green' },
  { value: 'amber', label: 'Honey Amber' },
  { value: 'teal', label: 'Coastal Teal' },
  { value: 'rose', label: 'Crimson Rose' },
  { value: 'blue', label: 'Deep Ocean Blue' },
  { value: 'orange', label: 'Spice Orange' },
];

interface AdminCategoryFormModalProps {
  isOpen: boolean;
  firebaseUser: User;
  editingCategory: Category | null;
  onClose: () => void;
  onSaved: (savedCategory: Category) => void;
}

export const AdminCategoryFormModal: React.FC<AdminCategoryFormModalProps> = ({
  isOpen,
  firebaseUser,
  editingCategory,
  onClose,
  onSaved,
}) => {
  const isEditing = Boolean(editingCategory);

  const [catId, setCatId] = useState('');
  const [name, setName] = useState('');
  const [banglaName, setBanglaName] = useState('');
  const [description, setDescription] = useState('');
  const [featuredTag, setFeaturedTag] = useState('');
  const [iconName, setIconName] = useState('Leaf');
  const [color, setColor] = useState('emerald');
  const [image, setImage] = useState(CATEGORIES[0].image);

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
    if (editingCategory) {
      setCatId(editingCategory.id);
      setName(editingCategory.name);
      setBanglaName(editingCategory.banglaName || '');
      setDescription(editingCategory.description || '');
      setFeaturedTag(editingCategory.featuredTag || '');
      setIconName(editingCategory.iconName || 'Leaf');
      setColor(editingCategory.color || 'emerald');
      setImage(editingCategory.image || CATEGORIES[0].image);
    } else {
      setCatId('');
      setName('');
      setBanglaName('');
      setDescription('');
      setFeaturedTag('');
      setIconName('Leaf');
      setColor('emerald');
      setImage(CATEGORIES[0].image);
    }
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Category English name is required.');
      return;
    }

    const resolvedId = isEditing
      ? editingCategory!.id
      : sanitizeSlugId(catId.trim() || name.trim());

    if (!resolvedId) {
      setError('Category slug must contain letters or numbers.');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveCatalogCategory(firebaseUser, {
        id: resolvedId,
        name: name.trim(),
        banglaName: banglaName.trim() || name.trim(),
        description: description.trim() || 'Authentic Sundarbans & coastal specialty collection.',
        featuredTag: featuredTag.trim() || undefined,
        iconName,
        color,
        image: image.trim() || CATEGORIES[0].image,
      });
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save category to Cloud Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="admin-category-form-modal"
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Category' : 'Add Category'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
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
            <div className="hidden sm:flex w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 items-center justify-center flex-shrink-0">
              {isEditing ? <Pencil className="w-4 h-4" /> : <Plus className="w-5 h-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-base font-extrabold break-words line-clamp-1">
                {isEditing ? `Edit Category — ${editingCategory?.name}` : 'Add New Category'}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Updates storefront categories &amp; filters live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close category form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cat-form-name"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Category Name (English) *
              </label>
              <input
                id="cat-form-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sundarbans Gift Hampers"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="cat-form-bangla"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Bangla Name (বাংলা নাম) *
              </label>
              <input
                id="cat-form-bangla"
                type="text"
                required
                value={banglaName}
                onChange={(e) => setBanglaName(e.target.value)}
                placeholder="যেমন: সুন্দরবন গিফট হ্যাম্পার"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cat-form-id"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Category Slug / ID {isEditing ? '(Locked)' : '(Auto if blank)'}
              </label>
              <input
                id="cat-form-id"
                type="text"
                disabled={isEditing}
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                placeholder="e.g. coastal-gift-hampers"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="cat-form-tag"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Featured Tag (Optional)
              </label>
              <input
                id="cat-form-tag"
                type="text"
                value={featuredTag}
                onChange={(e) => setFeaturedTag(e.target.value)}
                placeholder="e.g. Direct Harvest"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cat-form-icon"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Category Icon
              </label>
              <select
                id="cat-form-icon"
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-emerald-600"
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cat-form-color"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Accent Theme
              </label>
              <select
                id="cat-form-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-emerald-600"
              >
                {COLOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="cat-form-image"
              className="block text-xs font-bold text-slate-700"
            >
              Category Cover Image *
            </label>
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {image.trim() ? (
                  <img
                    src={image}
                    alt="Category preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  id="cat-form-image"
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/assets/... or https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {CATEGORIES.slice(0, 10).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setImage(cat.image)}
                      title={cat.name}
                      className={`w-7 h-7 rounded-md overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                        image === cat.image
                          ? 'border-emerald-600'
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

          <div>
            <label
              htmlFor="cat-form-desc"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              Description *
            </label>
            <textarea
              id="cat-form-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of products in this category..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="cat-form-submit-btn"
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
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Save Category' : 'Add Category'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
