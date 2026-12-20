import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { onAuthStateChanged, type User as FirebaseAuthUser } from 'firebase/auth';
import { Category, CategoryId, Product, ProductReview, CartItem, OrderDetails, OrderStatus, UserProfile } from './types';
import { CATEGORIES, PRODUCTS } from './data/products';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoriesSection } from './components/CategoriesSection';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistModal } from './components/WishlistModal';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { LocalSeafoodPromise } from './components/LocalSeafoodPromise';
import { Footer } from './components/Footer';
import { AboutUsModal } from './components/AboutUsModal';
import { TrustPolicyPage, type TrustPageId } from './components/TrustPolicyPage';
import { MessageSquare, ArrowUp } from 'lucide-react';
import { getOptionPrice } from './utils/pricing';
import { loadCartItems, saveCartItems } from './utils/cartStorage';
import {
  ACCOUNT_WISHLISTS_STORAGE_KEY,
  GUEST_WISHLIST_STORAGE_KEY,
  getWishlistAccountKey,
  loadActiveWishlist,
  loadGuestWishlist,
  mergeGuestWishlistIntoAccount,
  saveWishlistForUser,
  subscribeToCustomerWishlist,
} from './utils/wishlistStorage';
import {
  subscribeToCustomerOrders,
  syncOrderToFirestore,
} from './utils/firestoreOrders';
import {
  attachLiveCategoryCounts,
  fetchLiveCatalog,
} from './utils/firestoreCatalog';
import {
  subscribeToSupabaseProducts,
  type RealtimeSyncMode,
} from './utils/supabaseProducts';
import {
  loadGoogleCustomerProfile,
  mergeCustomerOrders,
  restoreActiveCustomerProfile,
  signOutCustomerSession,
} from './utils/customerAccounts';
import { auth, isAdmin, type AdminCommandTab } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AdminPortal, type AdminSubRoute } from './components/AdminPortal';
import { AdminProductFormModal } from './components/AdminProductFormModal';
import { AdminDeleteConfirmModal } from './components/AdminDeleteConfirmModal';
import { parseProductIdFromUrl } from './utils/productDetailHelpers';
import {
  computeReviewAggregates,
  fetchVisibleStorefrontReviews,
} from './utils/firestoreReviews';
import { applyStorefrontSeo, parseCategoryIdFromUrl } from './utils/seoManager';

function resolveAdminRoute(): AdminSubRoute | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();

  if (hash === '#/admin/login' || hash.startsWith('#/admin/login?') || pathname === '/admin/login') {
    return 'login';
  }
  if (
    hash === '#/admin' ||
    hash === '#/admin/' ||
    hash.startsWith('#/admin/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/')
  ) {
    return 'dashboard';
  }
  return null;
}

function resolveAdminTabFromUrl(): AdminCommandTab {
  if (typeof window === 'undefined') return 'orders';
  const raw = (window.location.hash || window.location.pathname).toLowerCase();
  if (raw.includes('/admin/settings')) return 'settings';
  if (raw.includes('/admin/admins') || raw.includes('/admin/management')) return 'admins';
  if (raw.includes('/admin/diagnostics')) return 'diagnostics';
  if (raw.includes('/admin/products')) return 'products';
  if (raw.includes('/admin/customers')) return 'customers';
  if (raw.includes('/admin/reviews')) return 'reviews';
  return 'orders';
}

function resolveTrustPageRoute(): TrustPageId | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.toLowerCase().replace(/\/+$/, '');
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');

  if (hash === '#/privacy' || hash === '#/privacy-policy' || pathname === '/privacy' || pathname === '/privacy-policy') {
    return 'privacy';
  }
  if (hash === '#/terms' || hash === '#/terms-and-conditions' || pathname === '/terms' || pathname === '/terms-and-conditions') {
    return 'terms';
  }
  if (
    hash === '#/return-refund' ||
    hash === '#/refund-policy' ||
    hash === '#/return-policy' ||
    pathname === '/return-refund' ||
    pathname === '/refund-policy'
  ) {
    return 'return-refund';
  }
  if (hash === '#/faq' || pathname === '/faq') {
    return 'faq';
  }
  return null;
}

export default function App() {
  const [adminRoute, setAdminRoute] = useState<AdminSubRoute | null>(() => resolveAdminRoute());
  const [adminInitialTab, setAdminInitialTab] = useState<AdminCommandTab>(() =>
    resolveAdminTabFromUrl()
  );
  const [trustPage, setTrustPage] = useState<TrustPageId | null>(() => resolveTrustPageRoute());
  // Navigation & Filter states (supports ?category=<id> deep link on initial load)
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(
    () => parseCategoryIdFromUrl(CATEGORIES) || 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Real visible customer reviews from Cloud Firestore (zero fake/seeded counts)
  const [storefrontReviews, setStorefrontReviews] = useState<ProductReview[]>([]);
  const reviewAggregates = useMemo(
    () => computeReviewAggregates(storefrontReviews),
    [storefrontReviews]
  );

  const refreshStorefrontReviews = useCallback(async () => {
    const visible = await fetchVisibleStorefrontReviews();
    setStorefrontReviews(visible);
  }, []);

  // Cart state with resilient localStorage persistence
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadCartItems());

  // Customer account state (strictly isolated per account via customerAccounts)
  const [user, setUser] = useState<UserProfile | null>(() => restoreActiveCustomerProfile());

  // Per-account & guest Wishlist state (strictly isolated per account; merges guest list on login)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadActiveWishlist(restoreActiveCustomerProfile())
  );
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [wishlistMergedNoticeCount, setWishlistMergedNoticeCount] = useState(0);

  // Orders state
  const [orders, setOrders] = useState<OrderDetails[]>(() => {
    try {
      const saved = localStorage.getItem('pos_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Live Catalog state (default 75 products + 15 categories synced with Supabase public.products)
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [catalogCategories, setCatalogCategories] = useState<Category[]>(() =>
    attachLiveCategoryCounts(CATEGORIES, PRODUCTS)
  );
  const [realtimeSyncMode, setRealtimeSyncMode] = useState<RealtimeSyncMode>('connecting');
  const catalogCategoriesRef = useRef<Category[]>(catalogCategories);
  const catalogProductsRef = useRef<Product[]>(catalogProducts);

  useEffect(() => {
    catalogCategoriesRef.current = catalogCategories;
  }, [catalogCategories]);

  useEffect(() => {
    catalogProductsRef.current = catalogProducts;
  }, [catalogProducts]);

  // Centralized verified Google Admin check (strictly hidden for guests & non-admin customers)
  const [firebaseAuthUser, setFirebaseAuthUser] = useState<FirebaseAuthUser | null>(
    auth.currentUser
  );
  const isCurrentUserAdmin = isAdmin(firebaseAuthUser);
  const signedInAdmin = isCurrentUserAdmin ? firebaseAuthUser : null;

  // Real-time cloud orders strictly for the signed-in customer (zero cross-account leakage)
  const [customerCloudOrders, setCustomerCloudOrders] = useState<OrderDetails[]>([]);
  const [customerOrdersSyncState, setCustomerOrdersSyncState] = useState<
    'connecting' | 'live' | 'local' | 'error'
  >('local');

  // Storefront Admin Edit Mode modal states (only rendered when isCurrentUserAdmin is true)
  const [isStorefrontProductModalOpen, setIsStorefrontProductModalOpen] = useState(false);
  const [storefrontEditingProduct, setStorefrontEditingProduct] = useState<Product | null>(null);
  const [storefrontDeletingProduct, setStorefrontDeletingProduct] = useState<Product | null>(null);

  // Immediately clear any stale admin modal/editing state on sign-out or switch to non-admin account
  useEffect(() => {
    if (!isCurrentUserAdmin) {
      setIsStorefrontProductModalOpen(false);
      setStorefrontEditingProduct(null);
      setStorefrontDeletingProduct(null);
    }
  }, [isCurrentUserAdmin, firebaseAuthUser?.uid]);

  // Modals & Drawers state (supports ?product=<id> deep link on initial load)
  const [pendingDeepLinkProductId, setPendingDeepLinkProductId] = useState<string | null>(() =>
    parseProductIdFromUrl()
  );
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(() => {
    const deepId = parseProductIdFromUrl();
    return deepId ? PRODUCTS.find((p) => p.id === deepId) || null : null;
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartDrawerTab, setCartDrawerTab] = useState<'cart' | 'orders'>('cart');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialSection, setAuthInitialSection] = useState<'orders' | 'profile'>('orders');
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(40);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const handleOpenProductDetail = useCallback((prod: Product) => {
    setQuickViewProduct(prod);
    setPendingDeepLinkProductId(null);
    if (typeof window !== 'undefined' && !window.location.hash.toLowerCase().startsWith('#/admin')) {
      const nextUrl = `/?product=${encodeURIComponent(prod.id)}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    }
  }, []);

  const handleCloseProductDetail = useCallback(() => {
    setQuickViewProduct(null);
    setPendingDeepLinkProductId(null);
    if (typeof window !== 'undefined' && window.location.search.includes('product=')) {
      const nextHash = window.location.hash || '';
      const categoryQuery =
        selectedCategory !== 'all' ? `?category=${encodeURIComponent(selectedCategory)}` : '';
      window.history.replaceState(null, '', `/${categoryQuery}${nextHash}`);
    }
  }, [selectedCategory]);

  const refreshCatalog = useCallback(async () => {
    const live = await fetchLiveCatalog();
    setCatalogProducts(live.products);
    setCatalogCategories(live.categories);
    setQuickViewProduct((current) => {
      if (current) {
        return live.products.find((p) => p.id === current.id) || null;
      }
      const deepId = parseProductIdFromUrl();
      if (deepId) {
        return live.products.find((p) => p.id === deepId) || null;
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!pendingDeepLinkProductId) return;
    const matched = catalogProducts.find((p) => p.id === pendingDeepLinkProductId);
    if (matched) {
      setQuickViewProduct(matched);
      setPendingDeepLinkProductId(null);
    }
  }, [pendingDeepLinkProductId, catalogProducts]);

  useEffect(() => {
    void refreshCatalog();
    void refreshStorefrontReviews();
  }, [refreshCatalog, refreshStorefrontReviews]);

  // Dynamic SEO metadata + Schema.org JSON-LD (Product / Category ItemList / Homepage)
  useEffect(() => {
    if (adminRoute !== null || trustPage !== null) return;
    applyStorefrontSeo({
      activeProduct: quickViewProduct,
      selectedCategory,
      categories: catalogCategories,
      visibleProducts: catalogProducts,
      reviewAggregates,
    });
  }, [
    adminRoute,
    trustPage,
    quickViewProduct,
    selectedCategory,
    catalogCategories,
    catalogProducts,
    reviewAggregates,
  ]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseAuthUser(nextUser);
      if (nextUser) {
        // Hydrate ONLY this Google user's isolated customer profile & saved address
        void loadGoogleCustomerProfile(nextUser)
          .then((loadedProfile) => {
            setUser(loadedProfile);
          })
          .catch(() => {
            // Keep existing state if transient error occurs
          });
      } else {
        // If previous customer session was Google-backed, clear it cleanly on sign-out
        setCustomerCloudOrders([]);
        setUser((prev) => (prev?.authProvider === 'google' ? null : prev));
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore My Orders listener: strictly scoped to the signed-in Google customer's UID
  useEffect(() => {
    if (!firebaseAuthUser || !user || user.authProvider !== 'google' || user.uid !== firebaseAuthUser.uid) {
      setCustomerCloudOrders([]);
      setCustomerOrdersSyncState(user ? 'local' : 'local');
      return;
    }

    setCustomerOrdersSyncState('connecting');
    const unsubscribeOrders = subscribeToCustomerOrders(
      firebaseAuthUser,
      () => catalogProductsRef.current,
      (liveOrders) => {
        setCustomerCloudOrders(liveOrders);
      },
      (syncState) => {
        setCustomerOrdersSyncState(syncState);
      }
    );

    return () => {
      unsubscribeOrders();
    };
  }, [firebaseAuthUser, user?.authProvider, user?.uid]);

  // Strictly isolated list of ONLY the signed-in customer's own orders (empty for guests)
  const customerOrders = useMemo(
    () => mergeCustomerOrders(customerCloudOrders, orders, user),
    [customerCloudOrders, orders, user]
  );

  // Per-account Wishlist sync + automatic Guest-to-Account merge on login & clean isolation on logout
  const userWishlistAccountKey = getWishlistAccountKey(user);
  useEffect(() => {
    let isCancelled = false;
    let unsubscribeWishlist: (() => void) | null = null;

    if (!user || !userWishlistAccountKey) {
      setWishlistMergedNoticeCount(0);
      setWishlistIds(loadGuestWishlist());
      return;
    }

    const matchingFirebaseUser =
      user.authProvider === 'google' &&
      firebaseAuthUser &&
      user.uid &&
      firebaseAuthUser.uid === user.uid
        ? firebaseAuthUser
        : null;

    void mergeGuestWishlistIntoAccount(user, matchingFirebaseUser)
      .then(({ ids, mergedFromGuestCount }) => {
        if (isCancelled) return;
        setWishlistIds(ids);
        if (mergedFromGuestCount > 0) {
          setWishlistMergedNoticeCount(mergedFromGuestCount);
        }
        if (matchingFirebaseUser && matchingFirebaseUser.emailVerified) {
          unsubscribeWishlist = subscribeToCustomerWishlist(matchingFirebaseUser, (cloudIds) => {
            if (!isCancelled) {
              setWishlistIds(cloudIds);
            }
          });
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setWishlistIds(loadActiveWishlist(user));
        }
      });

    return () => {
      isCancelled = true;
      if (unsubscribeWishlist) {
        unsubscribeWishlist();
      }
    };
  }, [
    userWishlistAccountKey,
    user?.authProvider,
    user?.uid,
    firebaseAuthUser?.uid,
    firebaseAuthUser?.emailVerified,
  ]);

  // Resolve wishlisted IDs to live catalog products (preserving saved order; zero fake data)
  const wishlistProducts = useMemo(() => {
    const productMap = new Map(catalogProducts.map((p) => [p.id, p]));
    return wishlistIds
      .map((id) => productMap.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [wishlistIds, catalogProducts]);

  const handleProductSaved = useCallback((savedProduct: Product) => {
    setCatalogProducts((prevProducts) => {
      const exists = prevProducts.some((p) => p.id === savedProduct.id);
      const nextProducts = exists
        ? prevProducts.map((p) => (p.id === savedProduct.id ? savedProduct : p))
        : [savedProduct, ...prevProducts];
      setCatalogCategories((prevCats) => attachLiveCategoryCounts(prevCats, nextProducts));
      return nextProducts;
    });
    setQuickViewProduct((current) =>
      current && current.id === savedProduct.id ? savedProduct : current
    );
    setCartItems((prevCart) =>
      prevCart.map((item) =>
        item.product.id === savedProduct.id ? { ...item, product: savedProduct } : item
      )
    );
  }, []);

  const handleProductDeleted = useCallback((deletedProductId: string) => {
    setCatalogProducts((prevProducts) => {
      const nextProducts = prevProducts.filter((p) => p.id !== deletedProductId);
      setCatalogCategories((prevCats) => attachLiveCategoryCounts(prevCats, nextProducts));
      return nextProducts;
    });
    setQuickViewProduct((current) =>
      current && current.id === deletedProductId ? null : current
    );
  }, []);

  // Real-Time Product Sync on Supabase public.products with graceful fallback to polling/refetch
  useEffect(() => {
    const unsubscribeRealtime = subscribeToSupabaseProducts({
      getCategories: () => catalogCategoriesRef.current,
      fallbackProducts: PRODUCTS,
      onUpsert: handleProductSaved,
      onDelete: handleProductDeleted,
      onFullRefetch: refreshCatalog,
      onModeChange: setRealtimeSyncMode,
    });
    return () => {
      unsubscribeRealtime();
    };
  }, [handleProductSaved, handleProductDeleted, refreshCatalog]);

  const handleCategorySaved = useCallback((savedCategory: Category) => {
    setCatalogCategories((prevCats) => {
      const exists = prevCats.some((c) => c.id === savedCategory.id);
      const nextCats = exists
        ? prevCats.map((c) =>
            c.id === savedCategory.id ? { ...savedCategory, itemCount: c.itemCount } : c
          )
        : [...prevCats, savedCategory];
      setCatalogProducts((prevProds) => {
        const updatedProds = prevProds.map((p) =>
          p.category === savedCategory.id ? { ...p, categoryName: savedCategory.name } : p
        );
        return updatedProds;
      });
      return nextCats;
    });
  }, []);

  // Sync cart to persistent storage
  useEffect(() => {
    saveCartItems(cartItems);
  }, [cartItems]);

  // Keep cart, wishlist, and local orders synced if modified in another tab
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'pos_cart_items') {
        setCartItems(loadCartItems());
      } else if (
        event.key === GUEST_WISHLIST_STORAGE_KEY ||
        event.key === ACCOUNT_WISHLISTS_STORAGE_KEY
      ) {
        setWishlistIds(loadActiveWishlist(user));
      } else if (event.key === 'pos_orders') {
        try {
          const parsed = event.newValue ? JSON.parse(event.newValue) : [];
          if (Array.isArray(parsed)) {
            setOrders(parsed as OrderDetails[]);
          }
        } catch {
          // ignore corrupted storage event
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [user]);

  // Customer profiles are persisted strictly per-account inside utils/customerAccounts.ts
  const handleCustomerLogout = useCallback(async () => {
    await signOutCustomerSession(user);
    setCustomerCloudOrders([]);
    setUser(null);
  }, [user]);

  const handleOpenAccountProfile = useCallback(() => {
    setAuthInitialSection('profile');
    setIsAuthOpen(true);
  }, []);

  const handleOpenMyOrders = useCallback(() => {
    setAuthInitialSection('orders');
    setIsAuthOpen(true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('pos_orders', JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  // Sync admin, trust policy & my-orders routes on hash or browser history navigation
  useEffect(() => {
    const syncRoute = () => {
      const nextAdminRoute = resolveAdminRoute();
      setAdminRoute(nextAdminRoute);
      if (nextAdminRoute === 'dashboard') {
        setAdminInitialTab(resolveAdminTabFromUrl());
      }
      setTrustPage(resolveTrustPageRoute());
      const hash = window.location.hash.toLowerCase().replace(/\/+$/, '');
      if (hash === '#/my-orders' || hash === '#/orders') {
        setAuthInitialSection('orders');
        setIsAuthOpen(true);
      } else if (hash === '#/wishlist') {
        setIsWishlistOpen(true);
      }
      const deepProductId = parseProductIdFromUrl();
      if (deepProductId) {
        const matched = catalogProductsRef.current.find((p) => p.id === deepProductId);
        if (matched) {
          setQuickViewProduct(matched);
        } else {
          setPendingDeepLinkProductId(deepProductId);
        }
      }
      const deepCategoryId = parseCategoryIdFromUrl(catalogCategoriesRef.current);
      if (deepCategoryId) {
        setSelectedCategory(deepCategoryId);
      }
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleOpenAdmin = useCallback(
    (tab: AdminCommandTab = 'orders') => {
      if (!isAdmin(firebaseAuthUser)) {
        return;
      }
      setTrustPage(null);
      setAdminInitialTab(tab);
      window.location.hash = `#/admin/${tab}`;
      setAdminRoute('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [firebaseAuthUser]
  );

  const handleOpenTrustPage = (page: TrustPageId) => {
    setAdminRoute(null);
    setTrustPage(page);
    const targetHash = `#/${page}`;
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', `/${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToStore = () => {
    setTrustPage(null);
    if (window.location.hash || window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateAdminRoute = (nextRoute: AdminSubRoute) => {
    const targetHash = nextRoute === 'login' ? '#/admin/login' : '#/admin/dashboard';
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', `/${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
    setAdminRoute(nextRoute);
  };

  const handleExitAdmin = () => {
    window.history.pushState(null, '', '/');
    setAdminRoute(null);
    setTrustPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Scroll listener for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cart actions
  const handleAddToCart = (
    product: Product,
    quantity: number = 1,
    selectedOption?: string
  ) => {
    const resolvedOption = selectedOption || product.weightOrSizeOptions?.[0];
    const unitPrice = getOptionPrice(product, resolvedOption);

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          (item.selectedOption || item.product.weightOrSizeOptions?.[0]) === resolvedOption
      );
      let next: CartItem[];
      if (existingIndex > -1) {
        next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
          selectedOption: resolvedOption,
          unitPrice,
        };
      } else {
        next = [
          ...prev,
          {
            product,
            quantity,
            selectedOption: resolvedOption,
            unitPrice,
          },
        ];
      }
      saveCartItems(next);
      return next;
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number, selectedOption?: string) => {
    if (quantity <= 0) {
      handleRemoveItem(productId, selectedOption);
      return;
    }
    setCartItems((prev) => {
      const next = prev.map((item) => {
        const itemOption = item.selectedOption || item.product.weightOrSizeOptions?.[0];
        return item.product.id === productId && (!selectedOption || itemOption === selectedOption)
          ? { ...item, quantity }
          : item;
      });
      saveCartItems(next);
      return next;
    });
  };

  const handleRemoveItem = (productId: string, selectedOption?: string) => {
    setCartItems((prev) => {
      const next = prev.filter((item) => {
        const itemOption = item.selectedOption || item.product.weightOrSizeOptions?.[0];
        return !(item.product.id === productId && (!selectedOption || itemOption === selectedOption));
      });
      saveCartItems(next);
      return next;
    });
  };

  // Wishlist actions (strictly per-account when signed in, guest storage when signed out)
  const persistWishlistUpdate = useCallback(
    (nextIds: string[]) => {
      const matchingFirebaseUser =
        user?.authProvider === 'google' &&
        firebaseAuthUser &&
        user.uid &&
        firebaseAuthUser.uid === user.uid
          ? firebaseAuthUser
          : null;
      void saveWishlistForUser(nextIds, user, matchingFirebaseUser);
    },
    [user, firebaseAuthUser]
  );

  const handleToggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
        persistWishlistUpdate(next);
        return next;
      });
    },
    [persistWishlistUpdate]
  );

  const handleRemoveFromWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        persistWishlistUpdate(next);
        return next;
      });
    },
    [persistWishlistUpdate]
  );

  const handleClearWishlist = useCallback(() => {
    setWishlistIds([]);
    setWishlistMergedNoticeCount(0);
    persistWishlistUpdate([]);
  }, [persistWishlistUpdate]);

  const handleMoveWishlistItemToCart = (product: Product) => {
    handleAddToCart(product, 1);
    handleRemoveFromWishlist(product.id);
  };

  const handleMoveAllWishlistToCart = () => {
    const movable = wishlistProducts.filter((p) => p.inStock && (p.stockCount ?? 1) > 0);
    if (movable.length === 0) return;
    movable.forEach((product) => handleAddToCart(product, 1));
    const movedIdSet = new Set(movable.map((p) => p.id));
    setWishlistIds((prev) => {
      const remaining = prev.filter((id) => !movedIdSet.has(id));
      persistWishlistUpdate(remaining);
      return remaining;
    });
  };

  const handleBuyNow = (
    product: Product,
    quantity: number = 1,
    selectedOption?: string
  ) => {
    const resolvedOption = selectedOption || product.weightOrSizeOptions?.[0];
    const unitPrice = getOptionPrice(product, resolvedOption);

    setCartItems((prev) => {
      const alreadyInCart = prev.some(
        (item) =>
          item.product.id === product.id &&
          (item.selectedOption || item.product.weightOrSizeOptions?.[0]) === resolvedOption
      );
      if (alreadyInCart) {
        return prev;
      }
      const next = [
        ...prev,
        {
          product,
          quantity,
          selectedOption: resolvedOption,
          unitPrice,
        },
      ];
      saveCartItems(next);
      return next;
    });
    setQuickViewProduct(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleProceedToCheckout = (discount: number, fee: number) => {
    setAppliedDiscount(discount);
    setDeliveryFee(fee);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderPlaced = (newOrder: OrderDetails) => {
    setOrders((prev) => [newOrder, ...prev]);
    saveCartItems([]);
    setCartItems([]); // clear cart
    void syncOrderToFirestore(newOrder);
  };

  const handleUpdateLocalOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const now = new Date();
    const updatedAtIso = now.toISOString();
    const updatedAt = now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, status: nextStatus, updatedAt, updatedAtIso }
          : order
      )
    );
  };

  const handleCategorySelect = (categoryId: CategoryId) => {
    if (trustPage !== null) {
      handleBackToStore();
    }
    setSelectedCategory(categoryId);
    setSearchQuery('');
    if (
      typeof window !== 'undefined' &&
      !quickViewProduct &&
      !window.location.hash.toLowerCase().startsWith('#/admin')
    ) {
      const nextUrl =
        categoryId === 'all' ? '/' : `/?category=${encodeURIComponent(categoryId)}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (adminRoute !== null) {
    return (
      <ErrorBoundary>
        <AdminPortal
          subRoute={adminRoute}
          initialTab={adminInitialTab}
          localOrders={orders}
          localUser={user}
          catalogProducts={catalogProducts}
          catalogCategories={catalogCategories}
          realtimeSyncMode={realtimeSyncMode}
          onRefreshCatalog={refreshCatalog}
          onProductSaved={handleProductSaved}
          onProductDeleted={handleProductDeleted}
          onCategorySaved={handleCategorySaved}
          onUpdateLocalOrderStatus={handleUpdateLocalOrderStatus}
          onReviewsModerated={() => void refreshStorefrontReviews()}
          onNavigateAdminRoute={handleNavigateAdminRoute}
          onExitAdmin={handleExitAdmin}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-white text-slate-900 flex flex-col selection:bg-emerald-200 selection:text-emerald-950 font-sans">
      {/* 1. Header with Brand, Search, Category Dropdown, Cart badge, User Auth */}
      <Header
        products={catalogProducts}
        categories={catalogCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          if (trustPage !== null && q.trim().length > 0) {
            handleBackToStore();
          }
          setSearchQuery(q);
        }}
        cartCount={totalCartCount}
        onOpenCart={() => {
          setCartDrawerTab('cart');
          setIsCartOpen(true);
        }}
        wishlistCount={wishlistProducts.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAuth={handleOpenAccountProfile}
        onOpenMyOrders={() => {
          setCartDrawerTab('orders');
          setIsCartOpen(true);
        }}
        customerOrderCount={customerOrders.length}
        user={user}
        onQuickViewProduct={handleOpenProductDetail}
        onOpenAboutUs={() => setIsAboutUsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {trustPage !== null ? (
          <TrustPolicyPage
            activePage={trustPage}
            onSelectPage={handleOpenTrustPage}
            onBackToStore={handleBackToStore}
          />
        ) : (
          <>
            {/* 2. Hero Section: Southern Frontier Organics */}
            <HeroSection
              onExploreHoney={() => {
                setSelectedCategory('sundarbans-honey');
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onExploreCategory={(cat) => {
                setSelectedCategory(cat);
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onViewDeals={() => {
                setSelectedCategory('all');
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* 3. Categories Section: Interactive Grid for Coastal & Sundarbans Categories */}
            <CategoriesSection
              products={catalogProducts}
              categories={catalogCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategorySelect}
            />

            {/* 4. Frontier Organic Promise Banner */}
            <LocalSeafoodPromise
              onExploreOrganic={() => {
                setSelectedCategory('all');
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* 5. Product Grid with BDT (৳) prices, filters, Quick View, Add to Cart & Admin Edit Mode */}
            <ProductGrid
              products={catalogProducts}
              categories={catalogCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategorySelect}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddToCart={handleAddToCart}
              onQuickView={handleOpenProductDetail}
              cartItems={cartItems}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              reviewAggregates={reviewAggregates}
              isAdminEditMode={isCurrentUserAdmin}
              onAdminAddProduct={
                isCurrentUserAdmin
                  ? () => {
                      if (!signedInAdmin) return;
                      setStorefrontEditingProduct(null);
                      setIsStorefrontProductModalOpen(true);
                    }
                  : undefined
              }
              onAdminEditProduct={
                isCurrentUserAdmin
                  ? (prod) => {
                      if (!signedInAdmin) return;
                      setStorefrontEditingProduct(prod);
                      setIsStorefrontProductModalOpen(true);
                    }
                  : undefined
              }
              onAdminDeleteProduct={
                isCurrentUserAdmin
                  ? (prod) => {
                      if (!signedInAdmin) return;
                      setStorefrontDeletingProduct(prod);
                    }
                  : undefined
              }
            />
          </>
        )}
      </main>

      {/* 6. Footer with Phone, Email, Address, Socials, Policies & Coverage */}
      <Footer
        categories={catalogCategories}
        onSelectCategory={handleCategorySelect}
        onOpenAboutUs={() => setIsAboutUsOpen(true)}
        onOpenTrustPage={handleOpenTrustPage}
      />

      {/* Storefront Admin Edit Mode Modals (rendered strictly when verified Google admin is signed in) */}
      {isCurrentUserAdmin && signedInAdmin && (
        <>
          <AdminProductFormModal
            isOpen={isStorefrontProductModalOpen}
            firebaseUser={signedInAdmin}
            categories={catalogCategories}
            editingProduct={storefrontEditingProduct}
            onClose={() => {
              setIsStorefrontProductModalOpen(false);
              setStorefrontEditingProduct(null);
            }}
            onSaved={handleProductSaved}
          />
          <AdminDeleteConfirmModal
            product={storefrontDeletingProduct}
            firebaseUser={signedInAdmin}
            onClose={() => setStorefrontDeletingProduct(null)}
            onDeleted={handleProductDeleted}
          />
        </>
      )}

      {/* Modals & Slide-outs */}
      
      {/* About Us & MSI VERTEX Modal */}
      <AboutUsModal
        isOpen={isAboutUsOpen}
        onClose={() => setIsAboutUsOpen(false)}
      />

      {/* Quick View Product Modal with Gallery Zoom, Verified Reviews, Related Products & Share */}
      <ProductDetailModal
        product={quickViewProduct}
        allProducts={catalogProducts}
        onClose={handleCloseProductDetail}
        onSelectProduct={handleOpenProductDetail}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        isWishlisted={Boolean(quickViewProduct && wishlistIds.includes(quickViewProduct.id))}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        reviewAggregates={reviewAggregates}
        firebaseUser={firebaseAuthUser}
        user={user}
        customerOrders={customerOrders}
        onOpenAuth={() => {
          handleCloseProductDetail();
          handleOpenAccountProfile();
        }}
        onReviewsUpdated={() => void refreshStorefrontReviews()}
      />

      {/* Wishlist Drawer / Modal */}
      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={wishlistProducts}
        user={user}
        mergedNoticeCount={wishlistMergedNoticeCount}
        onDismissMergedNotice={() => setWishlistMergedNoticeCount(0)}
        onRemoveItem={handleRemoveFromWishlist}
        onClearWishlist={handleClearWishlist}
        onMoveToCart={handleMoveWishlistItemToCart}
        onMoveAllToCart={handleMoveAllWishlistToCart}
        onQuickViewProduct={handleOpenProductDetail}
        onOpenAuth={handleOpenAccountProfile}
        onOpenCart={() => {
          setCartDrawerTab('cart');
          setIsCartOpen(true);
        }}
      />

      {/* Cart & Orders Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        initialTab={cartDrawerTab}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
        user={user}
        orders={customerOrders}
        ordersSyncState={customerOrdersSyncState}
        onOpenAuth={() => {
          setIsCartOpen(false);
          handleOpenAccountProfile();
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onBackToCart={() => {
          setIsCheckoutOpen(false);
          setCartDrawerTab('cart');
          setIsCartOpen(true);
        }}
        items={cartItems}
        discount={appliedDiscount}
        deliveryFee={deliveryFee}
        user={user}
        onOpenAuth={() => {
          setIsCheckoutOpen(false);
          handleOpenAccountProfile();
        }}
        onOpenMyOrders={() => {
          setIsCheckoutOpen(false);
          handleOpenMyOrders();
        }}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Auth / Account & Live My Orders Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        firebaseUser={firebaseAuthUser}
        onLogin={(profile) => {
          setUser(profile);
          setIsAuthOpen(false);
        }}
        onUpdateProfile={(updatedProfile) => {
          setUser(updatedProfile);
        }}
        onLogout={handleCustomerLogout}
        orders={customerOrders}
        ordersSyncState={customerOrdersSyncState}
        initialSection={authInitialSection}
        wishlistCount={wishlistProducts.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAdmin={isCurrentUserAdmin ? handleOpenAdmin : undefined}
      />

      {/* Floating WhatsApp Quick Chat & Order Button */}
      <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col gap-2 items-end">
        {showScrollTop && (
          <button
            id="scroll-to-top-btn"
            type="button"
            onClick={scrollToTop}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white text-slate-700 shadow-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
            aria-label="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        <a
          id="floating-whatsapp-btn"
          href="https://wa.me/8801614261129?text=Hello%20Paikgacha%20Online%20Shopping,%20I%20have%20an%20order%20inquiry."
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xl transition-all hover:scale-105 active:scale-95 group"
          title="Direct WhatsApp Order (+880 1614-261129)"
          aria-label="WhatsApp Order"
        >
          <MessageSquare className="w-4 h-4 text-emerald-200 group-hover:rotate-6 transition-transform" />
          <span className="hidden sm:inline">WhatsApp Order</span>
        </a>
      </div>
    </div>
    </ErrorBoundary>
  );
}
