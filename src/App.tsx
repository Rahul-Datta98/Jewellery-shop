import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/seedData';
import {
  AppView,
  CartItem,
  ContactInquiry,
  Customer,
  MetalFinish,
  Order,
  OrderStatus,
  PaymentGateway,
  Product,
  ProductCategory,
} from './types/store';
import { calculateCartTotals } from './utils/commerce';
import { classifyDeliveryZone, generateTrackingNumber } from './utils/delivery';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HomeShowcase } from './components/HomeShowcase';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { ScrollToTopGlassDrop } from './components/MotionEffects';

const StoreGallery = lazy(() =>
  import('./components/StoreGallery').then((m) => ({ default: m.StoreGallery })),
);
const DeliveryTrackerView = lazy(() =>
  import('./components/DeliveryTrackerView').then((m) => ({
    default: m.DeliveryTrackerView,
  })),
);
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView })),
);

const STORAGE_KEYS = {
  products: 'sj_products_v3',
  customers: 'sj_customers_v2',
  orders: 'sj_orders_v3',
  cart: 'sj_cart_v2',
  wishlist: 'sj_wishlist_v2',
  inquiries: 'sj_inquiries_v2',
} as const;

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [galleryCategory, setGalleryCategory] = useState<ProductCategory | 'All'>('All');

  const [products, setProducts] = useState<Product[]>(() =>
    loadStored(STORAGE_KEYS.products, INITIAL_PRODUCTS),
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    loadStored(STORAGE_KEYS.customers, INITIAL_CUSTOMERS),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStored(STORAGE_KEYS.orders, INITIAL_ORDERS),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStored(STORAGE_KEYS.cart, []),
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadStored(STORAGE_KEYS.wishlist, ['prod-bypass-solitaire']),
  );
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() =>
    loadStored(STORAGE_KEYS.inquiries, []),
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; showBagAction?: boolean } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
      window.localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota errors in private contexts
    }
  }, [products, customers, orders, cart, wishlistIds, inquiries]);

  const showToast = (message: string, showBagAction = false) => {
    setToast({ message, showBagAction });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2600);
  };

  const handleCopyPromo = (code: string) => {
    try {
      const p = navigator.clipboard?.writeText(code);
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    showToast(`Promo code ${code} ready — apply in your bag`, cart.length > 0);
  };

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExploreCategory = (category?: ProductCategory) => {
    setGalleryCategory(category ?? 'All');
    setActiveView('gallery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackOrder = (orderId: string) => {
    setTrackedOrderId(orderId);
    setActiveView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleAddToCart = (
    product: Product,
    metal: MetalFinish = product.metal,
    size: string = product.sizes[0] ?? 'One Size',
  ) => {
    const lineId = `${product.id}__${metal}__${size}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === lineId);
      if (existing) {
        return prev.map((item) =>
          item.id === lineId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          product,
          quantity: 1,
          selectedMetal: metal,
          selectedSize: size,
        },
      ];
    });
    showToast(`Added ${product.name} to bag`, true);
  };

  const handleUpdateCartQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === lineId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (lineId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== lineId));
  };

  const handleCompleteOrder = (payload: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
    city: string;
    state: string;
    postalCode: string;
    gateway: PaymentGateway;
    promoCode?: string;
    totals: ReturnType<typeof calculateCartTotals>;
  }): Order => {
    const nextOrderNumber = 1092 + orders.length;
    const orderId = `SJ-2026-${nextOrderNumber}`;
    const refPrefix: Record<PaymentGateway, string> = {
      razorpay_pending: 'RZP-HOLD',
      whatsapp_quote: 'WA-QT',
      wire_escrow: 'ESCROW',
      cod_salon: 'COD',
      card: 'CARD',
      apple_pay: 'APAY',
      paypal: 'PP',
    };
    const paymentReference = `${refPrefix[payload.gateway]}-${Math.floor(100000 + Math.random() * 899999)}`;

    const paymentStatusByGateway: Record<PaymentGateway, Order['paymentStatus']> = {
      razorpay_pending: 'Pending Gateway',
      whatsapp_quote: 'WhatsApp Quote',
      wire_escrow: 'Pending Gateway',
      cod_salon: 'Pay on Delivery',
      card: 'Paid',
      apple_pay: 'Paid',
      paypal: 'Paid',
    };

    const estimate = classifyDeliveryZone(
      payload.city,
      payload.state,
      payload.postalCode,
      payload.totals.subtotal - payload.totals.discount,
    );
    const trackingNumber = generateTrackingNumber(orderId, estimate.zone);

    // Upsert customer record so dashboard client directory stays live
    const existingCustomer = customers.find(
      (c) => c.email.toLowerCase() === payload.customerEmail.toLowerCase(),
    );
    const customerId = existingCustomer?.id ?? `cust-${Date.now()}`;

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerId,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      shippingAddress: payload.shippingAddress,
      destinationCity: payload.city,
      destinationState: payload.state,
      postalCode: payload.postalCode,
      deliveryZone: estimate.zone,
      trackingNumber,
      paymentStatus: paymentStatusByGateway[payload.gateway],
      items: cart.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        category: line.product.category,
        metal: line.selectedMetal,
        size: line.selectedSize,
        quantity: line.quantity,
        unitPrice: line.product.price,
      })),
      subtotal: payload.totals.subtotal,
      discount: payload.totals.discount,
      shipping: payload.totals.shipping,
      tax: payload.totals.tax,
      total: payload.totals.total,
      promoCode: payload.promoCode,
      paymentGateway: payload.gateway,
      paymentReference,
      status: 'Processing',
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (existingCustomer) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === existingCustomer.id
            ? {
                ...c,
                totalSpent: Math.round((c.totalSpent + payload.totals.total) * 100) / 100,
                ordersCount: c.ordersCount + 1,
                status: 'Active',
              }
            : c,
        ),
      );
    } else {
      const createdCustomer: Customer = {
        id: customerId,
        name: payload.customerName,
        email: payload.customerEmail,
        phone: '+91 98201 55199',
        city: payload.city,
        tier: payload.totals.total >= 400000 ? 'Private Client' : 'Collector',
        status: 'Active',
        totalSpent: payload.totals.total,
        ordersCount: 1,
        joinedAt: new Date().toISOString().slice(0, 10),
        preferredMetal: cart[0]?.selectedMetal ?? 'Platinum',
        notes: `Acquired ${cart[0]?.product.name ?? 'fine jewelry'} via digital boutique.`,
      };
      setCustomers((prev) => [createdCustomer, ...prev]);
    }

    // Decrement product vault stock
    setProducts((prev) =>
      prev.map((prod) => {
        const boughtQty = cart
          .filter((c) => c.product.id === prod.id)
          .reduce((sum, c) => sum + c.quantity, 0);
        if (boughtQty <= 0) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - boughtQty) };
      }),
    );

    setCart([]);
    return newOrder;
  };

  const handleAddCustomer = (
    customer: Omit<Customer, 'id' | 'joinedAt' | 'totalSpent' | 'ordersCount'>,
  ) => {
    const newCustomer: Customer = {
      ...customer,
      id: `cust-${Date.now()}`,
      joinedAt: new Date().toISOString().slice(0, 10),
      totalSpent: 0,
      ordersCount: 0,
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    showToast(`Added ${newCustomer.name} to client directory`);
  };

  const handleUpdateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    );
    showToast('Client record updated');
  };

  const handleDeleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast('Client removed from directory');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p,
      ),
    );
  };

  const handleAddProduct = (
    product: Omit<Product, 'id' | 'rating' | 'reviewsCount' | 'featured' | 'trending'>,
  ) => {
    const created: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 1,
      featured: true,
      trending: false,
    };
    setProducts((prev) => [created, ...prev]);
    showToast(`Published ${created.name} to Store Gallery`);
  };

  const handleSubmitInquiry = (
    inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>,
  ) => {
    setInquiries((prev) => [
      {
        ...inquiry,
        id: `inq-${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF8F2] text-neutral-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        cartCount={cartCount}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <div key="view-home" className="animate-view-enter">
            <HeroSection
              products={products}
              onOpenContact={() => setContactOpen(true)}
              onExploreCategory={handleExploreCategory}
              onSelectProduct={(product) => setSelectedProduct(product)}
            />
            <HomeShowcase
              products={products}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectCategory={handleExploreCategory}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onQuickAdd={(product) => handleAddToCart(product)}
              onOpenDashboard={() => handleNavigate('dashboard')}
              onCopyPromo={handleCopyPromo}
            />
          </div>
        )}

        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center indian-art-ivory-bg">
              <div className="text-center space-y-2">
                <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#DFBE7B] border-t-black animate-spin" />
                <p className="font-serif text-sm text-neutral-600">Loading Solid Jewellery...</p>
              </div>
            </div>
          }
        >
          {activeView === 'gallery' && (
            <div key="view-gallery" className="animate-view-enter">
              <StoreGallery
                products={products}
                initialCategory={galleryCategory}
                onCategoryChange={setGalleryCategory}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onSelectProduct={(product) => setSelectedProduct(product)}
                onQuickAdd={(product) => handleAddToCart(product)}
              />
            </div>
          )}

          {activeView === 'tracking' && (
            <div key="view-tracking" className="animate-view-enter">
              <DeliveryTrackerView
                orders={orders}
                initialOrderId={trackedOrderId}
                onExploreGallery={() => handleExploreCategory()}
              />
            </div>
          )}

          {activeView === 'dashboard' && (
            <div key="view-dashboard" className="animate-view-enter">
              <DashboardView
                products={products}
                customers={customers}
                orders={orders}
                inquiries={inquiries}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomer={handleUpdateCustomer}
                onDeleteCustomer={handleDeleteCustomer}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onAdjustStock={handleAdjustStock}
                onAddProduct={handleAddProduct}
                onTrackOrder={handleTrackOrder}
                onReturnToStore={() => handleNavigate('home')}
              />
            </div>
          )}
        </Suspense>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleExploreCategory}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        isSaved={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(product, metal, size) => handleAddToCart(product, metal, size)}
      />

      <CartCheckoutDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
        onTrackOrder={handleTrackOrder}
        onViewInDashboard={() => handleNavigate('dashboard')}
      />

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        onSubmitInquiry={handleSubmitInquiry}
      />

      {/* Floating Liquid Glass Drop Scroll-to-Top Indicator */}
      <ScrollToTopGlassDrop />

      {/* Minimalist Frosted Glass Drop Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-drop-dark animate-glass-drop fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full text-white text-xs font-medium flex items-center gap-3"
        >
          <span>{toast.message}</span>
          {toast.showBagAction && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="text-[#FBD6C0] underline underline-offset-2 hover:text-white"
            >
              View Bag
            </button>
          )}
        </div>
      )}
    </div>
  );
}
