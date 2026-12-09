import React, { useState, useEffect } from 'react';
import { CategoryId, Product, CartItem, OrderDetails, UserProfile } from './types';
import { PRODUCTS } from './data/products';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoriesSection } from './components/CategoriesSection';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { LocalSeafoodPromise } from './components/LocalSeafoodPromise';
import { Footer } from './components/Footer';
import { AboutUsModal } from './components/AboutUsModal';
import { MessageSquare, Phone, ArrowUp } from 'lucide-react';

export default function App() {
  // Navigation & Filter states
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart state with localStorage persistence
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('pos_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // User state
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('pos_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Orders state
  const [orders, setOrders] = useState<OrderDetails[]>(() => {
    try {
      const saved = localStorage.getItem('pos_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals & Drawers state
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(40);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('pos_cart_items', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('pos_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pos_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('pos_orders', JSON.stringify(orders));
  }, [orders]);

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
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id && item.selectedOption === selectedOption
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            product,
            quantity,
            selectedOption: selectedOption || product.weightOrSizeOptions?.[0],
          },
        ];
      }
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number, selectedOption?: string) => {
    if (quantity <= 0) {
      handleRemoveItem(productId, selectedOption);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && (!selectedOption || item.selectedOption === selectedOption)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string, selectedOption?: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && (!selectedOption || item.selectedOption === selectedOption))
      )
    );
  };

  const handleBuyNow = (
    product: Product,
    quantity: number = 1,
    selectedOption?: string
  ) => {
    handleAddToCart(product, quantity, selectedOption);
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
    setCartItems([]); // clear cart
  };

  const handleCategorySelect = (categoryId: CategoryId) => {
    setSelectedCategory(categoryId);
    setSearchQuery('');
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col selection:bg-emerald-200 selection:text-emerald-950 font-sans">
      {/* 1. Header with Brand, Search, Category Dropdown, Cart badge, User Auth */}
      <Header
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        user={user}
        onQuickViewProduct={(prod) => setQuickViewProduct(prod)}
        onOpenAboutUs={() => setIsAboutUsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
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

        {/* 3. Categories Section: Interactive Grid for the 5 Southern Frontier Organic categories */}
        <CategoriesSection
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

        {/* 5. Product Grid with BDT (৳) prices, filters, Quick View, and Add to Cart */}
        <ProductGrid
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
          searchQuery={searchQuery}
          onAddToCart={handleAddToCart}
          onQuickView={(prod) => setQuickViewProduct(prod)}
          cartItems={cartItems}
        />
      </main>

      {/* 6. Footer with Phone, Email, Address, Socials & Coverage */}
      <Footer
        onSelectCategory={handleCategorySelect}
        onOpenAboutUs={() => setIsAboutUsOpen(true)}
      />

      {/* Modals & Slide-outs */}
      
      {/* About Us & MSI VERTEX Modal */}
      <AboutUsModal
        isOpen={isAboutUsOpen}
        onClose={() => setIsAboutUsOpen(false)}
      />

      {/* Quick View Product Modal */}
      <ProductDetailModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        discount={appliedDiscount}
        deliveryFee={deliveryFee}
        user={user}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Auth / Account Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onLogin={(profile) => {
          setUser(profile);
          setIsAuthOpen(false);
        }}
        onLogout={() => {
          setUser(null);
        }}
        orders={orders}
      />

      {/* Floating WhatsApp Quick Chat & Order Button */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5 items-end">
        {showScrollTop && (
          <button
            id="scroll-to-top-btn"
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full bg-white text-slate-700 shadow-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition-all hover:scale-105"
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xl transition-all hover:scale-105 active:scale-95 group"
          title="Direct WhatsApp Order (+880 1614-261129)"
        >
          <MessageSquare className="w-4 h-4 text-emerald-200 group-hover:rotate-6 transition-transform" />
          <span className="hidden sm:inline">WhatsApp Order</span>
        </a>
      </div>
    </div>
  );
}
