import { useEffect, useMemo, useState } from 'react';
import {
  PRODUCTS,
  SAMPLE_ORDERS,
  type Product,
  type ProductCategory,
  type SampleOrder,
} from './data/northstarConfig';
import {
  filterAndSortProducts,
  generateOrderId,
  type CartItem,
  type OrderFormInput,
  type SortOption,
} from './utils/storeLogic';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ShopSection } from './components/ShopSection';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { SellToUsSection } from './components/SellToUsSection';
import { SupportSection } from './components/SupportSection';
import { AboutSection } from './components/AboutSection';
import { ChatWidget } from './components/ChatWidget';
import { Footer } from './components/Footer';
import {
  SupportTicketDrawer,
  type SupportDrawerPrefill,
} from './components/SupportTicketDrawer';

const CART_STORAGE_KEY = 'northstar_cart_v1';
const ORDERS_STORAGE_KEY = 'northstar_orders_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function readStoredOrders(): SampleOrder[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return SAMPLE_ORDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_ORDERS;
    return parsed.length > 0 ? parsed : SAMPLE_ORDERS;
  } catch {
    return SAMPLE_ORDERS;
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSupportDrawerOpen, setIsSupportDrawerOpen] = useState(false);
  const [supportDrawerPrefill, setSupportDrawerPrefill] =
    useState<SupportDrawerPrefill | null>(null);
  const [prefilledOrderId, setPrefilledOrderId] = useState('');

  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStoredCart());
  const [orders, setOrders] = useState<SampleOrder[]>(() => readStoredOrders());

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(PRODUCTS, {
        category: selectedCategory,
        query: searchQuery,
        sort: sortBy,
      }),
    [selectedCategory, searchQuery, sortBy],
  );

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantityToAdd = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item,
        );
      }
      return [...prev, { productId: product.id, quantity: quantityToAdd }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQuantity } : item,
      ),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleSubmitOrder = (
    form: OrderFormInput,
    itemsSummary: string,
    total: number,
  ): SampleOrder => {
    const newOrder: SampleOrder = {
      orderId: generateOrderId(orders),
      status: form.requestType === 'Bulk Quote' ? 'Order Received' : 'Processing',
      date: new Date().toISOString().slice(0, 10),
      customerLabel: form.organization.trim(),
      itemsSummary,
      total,
      estimatedDelivery:
        form.requestType === 'Bulk Quote'
          ? 'Quote review within 1 business day'
          : 'Estimated dispatch within 1–2 business days',
      carrierNote:
        form.notes.trim() ||
        'Submitted via storefront checkout drawer (stored locally in this browser session).',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    return newOrder;
  };

  const handleTrackOrder = (orderId: string) => {
    setPrefilledOrderId(orderId);
    scrollToSection('support');
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const openSupportDrawer = (prefill?: SupportDrawerPrefill) => {
    setSupportDrawerPrefill(prefill ?? null);
    setIsSupportDrawerOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-700">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => scrollToSection('shop')}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSupport={() => openSupportDrawer()}
      />

      <main className="flex-1">
        <HeroSection
          onShopClick={() => scrollToSection('shop')}
          onSellClick={() => scrollToSection('sell')}
        />

        <ShopSection
          products={filteredProducts}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onClearFilters={handleClearFilters}
          onQuickView={setQuickViewProduct}
          onAddToCart={(product) => handleAddToCart(product, 1)}
        />

        <SellToUsSection />

        <SupportSection
          orders={orders}
          prefilledOrderId={prefilledOrderId}
          onClearPrefill={() => setPrefilledOrderId('')}
          onOpenChat={() => setIsChatOpen(true)}
          onOpenSupportTicket={(prefill) => openSupportDrawer(prefill)}
        />

        <AboutSection />
      </main>

      <Footer />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        products={PRODUCTS}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onSubmitOrder={handleSubmitOrder}
        onTrackOrder={handleTrackOrder}
        onOpenSupportTicket={(orderId) =>
          openSupportDrawer({ topic: 'Order Status', orderId })
        }
      />

      <SupportTicketDrawer
        isOpen={isSupportDrawerOpen}
        onClose={() => setIsSupportDrawerOpen(false)}
        prefill={supportDrawerPrefill}
        onClearPrefill={() => setSupportDrawerPrefill(null)}
        onOpenOrderLookup={() => scrollToSection('support')}
        onOpenAiChat={() => setIsChatOpen(true)}
      />

      <ChatWidget
        isOpen={isChatOpen}
        onToggle={setIsChatOpen}
        onJumpToSupport={() => scrollToSection('support')}
        onOpenSupportTicket={() => openSupportDrawer()}
        orders={orders}
      />
    </div>
  );
}
