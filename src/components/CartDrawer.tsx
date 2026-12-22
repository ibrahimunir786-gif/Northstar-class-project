import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Headset,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  SITE_CONFIG,
  type Product,
  type SampleOrder,
} from '../data/northstarConfig';
import {
  calculateCartTotals,
  formatCurrency,
  validateOrderForm,
  type CartItem,
  type OrderFormInput,
} from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onSubmitOrder: (form: OrderFormInput, itemsSummary: string, total: number) => SampleOrder;
  onTrackOrder: (orderId: string) => void;
  onOpenSupportTicket: (orderId: string) => void;
}

const INITIAL_FORM: OrderFormInput = {
  requestType: 'Order',
  contactName: '',
  organization: '',
  email: '',
  phone: '',
  notes: '',
};

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitOrder,
  onTrackOrder,
  onOpenSupportTicket,
}: CartDrawerProps) {
  const [form, setForm] = useState<OrderFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<SampleOrder | null>(null);
  const [submittedType, setSubmittedType] = useState<'Order' | 'Bulk Quote'>('Order');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const productMap = new Map(products.map((p) => [p.id, p]));
  const detailedItems = cartItems
    .map((item) => ({ item, product: productMap.get(item.productId) }))
    .filter((entry): entry is { item: CartItem; product: Product } => Boolean(entry.product));

  const totals = calculateCartTotals(
    cartItems,
    products,
    SITE_CONFIG.freeShippingThreshold,
    SITE_CONFIG.standardShippingFee,
  );

  const handleFieldChange = (field: keyof OrderFormInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOrderForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const summary = detailedItems
      .map((entry) => `${entry.product.name} × ${entry.item.quantity}`)
      .join(', ');

    const created = onSubmitOrder(form, summary, totals.total);
    setSubmittedType(form.requestType);
    setConfirmedOrder(created);
    setForm(INITIAL_FORM);
    setErrors({});
  };

  const handleCloseDrawer = () => {
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F2942]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl animate-ns-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F2942]">
              {confirmedOrder ? 'Request Received' : 'Shopping Cart'}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-slate-500 tabular-nums">
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} selected
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close shopping cart"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-[#0F2942] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="py-6 space-y-5 animate-ns-fade-up">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F2942]">
                    {submittedType === 'Bulk Quote'
                      ? 'Bulk quote request submitted'
                      : 'Order request confirmed'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Reference ID{' '}
                    <span className="font-mono font-semibold text-[#0F2942]">
                      {confirmedOrder.orderId}
                    </span>{' '}
                    has been saved locally for lookup in the Support section.
                  </p>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Organization</span>
                  <span className="font-medium text-[#0F2942] text-right">
                    {confirmedOrder.customerLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Status</span>
                  <span className="font-medium text-[#0D9488]">
                    {confirmedOrder.status}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-slate-500 mb-1">Items</p>
                  <p className="text-[#0F2942] font-medium">
                    {confirmedOrder.itemsSummary}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between gap-4">
                  <span className="text-slate-500">Estimated Total</span>
                  <span className="font-mono font-semibold text-[#0F2942] tabular-nums">
                    {formatCurrency(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                This confirmation is a demonstration storefront submission stored in
                your browser session. No payment has been charged.
              </p>

              <div className="flex flex-col gap-2.5 pt-2">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const id = confirmedOrder.orderId;
                      handleCloseDrawer();
                      onTrackOrder(id);
                    }}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    Track {confirmedOrder.orderId}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="px-4 py-2.5 text-sm font-semibold text-[#0F2942] border border-slate-300 hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.orderId;
                    handleCloseDrawer();
                    onOpenSupportTicket(id);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F2942] bg-[#F8FAFC] hover:bg-teal-50 hover:text-[#0D9488] border border-slate-200 hover:border-[#0D9488]/40 rounded-lg transition-colors cursor-pointer"
                >
                  <Headset className="w-4 h-4" aria-hidden="true" />
                  Chat with a Representative
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-slate-300 mb-3" strokeWidth={1.5} />
              <h3 className="text-base font-semibold text-[#0F2942] mb-1">
                Your cart is empty
              </h3>
              <p className="text-sm text-slate-500 max-w-xs mb-5">
                Add surgical instruments or sterilization supplies from the catalog
                to submit an order or request a bulk quote.
              </p>
              <a
                href="#shop"
                onClick={handleCloseDrawer}
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors"
              >
                Browse Products
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Itemized list */}
              <ul className="divide-y divide-slate-200 border-b border-slate-200">
                {detailedItems.map(({ item, product }) => (
                  <li key={product.id} className="py-4 flex gap-3.5">
                    <ProductImage
                      src={product.image}
                      alt={product.imageAlt}
                      position={product.imagePosition}
                      zoom={product.imageZoom}
                      className="w-20 h-16 rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#0F2942] leading-snug">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5 tabular-nums">
                        {formatCurrency(product.price)} · {product.unitLabel}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-md bg-[#F8FAFC]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-[#0F2942] hover:bg-slate-200/70 rounded-l-md cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-semibold text-[#0F2942] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-[#0F2942] hover:bg-slate-200/70 rounded-r-md cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#0F2942] tabular-nums">
                          {formatCurrency(product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-mono font-medium text-[#0F2942] tabular-nums">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Estimated Shipping</span>
                  <span className="font-mono font-medium text-[#0F2942] tabular-nums">
                    {totals.freeShippingEligible
                      ? 'Free'
                      : formatCurrency(totals.shippingFee)}
                  </span>
                </div>
                {!totals.freeShippingEligible && (
                  <p className="text-xs text-slate-500 pt-0.5 tabular-nums">
                    Add {formatCurrency(totals.amountUntilFreeShipping)} more for free
                    standard shipping.
                  </p>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-semibold text-[#0F2942]">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums" data-testid="cart-total-amount">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>

              {/* Submit Order / Request Bulk Quote Form */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-3.5" noValidate>
                <div className="flex gap-1.5 p-1 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                  {(['Order', 'Bulk Quote'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleFieldChange('requestType', mode)}
                      className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        form.requestType === mode
                          ? 'bg-white text-[#0F2942] shadow-sm border border-slate-200'
                          : 'text-slate-600 hover:text-[#0F2942]'
                      }`}
                    >
                      {mode === 'Order' ? 'Submit Order' : 'Request Bulk Quote'}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="cart-contact-name"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Contact Name *
                  </label>
                  <input
                    id="cart-contact-name"
                    type="text"
                    value={form.contactName}
                    onChange={(e) => handleFieldChange('contactName', e.target.value)}
                    placeholder="Dr. Jordan Ellis"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                  />
                  {errors.contactName && (
                    <p className="text-xs text-red-600 mt-1">{errors.contactName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cart-org"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Clinic / Hospital / Organization *
                  </label>
                  <input
                    id="cart-org"
                    type="text"
                    value={form.organization}
                    onChange={(e) => handleFieldChange('organization', e.target.value)}
                    placeholder="Meadowbrook Outpatient Clinic"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                  />
                  {errors.organization && (
                    <p className="text-xs text-red-600 mt-1">{errors.organization}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="cart-email"
                      className="block text-xs font-medium text-[#0F2942] mb-1"
                    >
                      Email *
                    </label>
                    <input
                      id="cart-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="procurement@clinic.org"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="cart-phone"
                      className="block text-xs font-medium text-[#0F2942] mb-1"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+1 (555) 010-2400"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cart-notes"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Delivery or Quote Notes
                  </label>
                  <textarea
                    id="cart-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => handleFieldChange('notes', e.target.value)}
                    placeholder="Glove sizing, voltage preference, or requested delivery window..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                >
                  {form.requestType === 'Order'
                    ? 'Submit Order Request'
                    : 'Request Bulk Quote'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
