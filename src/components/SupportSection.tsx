import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Headset,
  Mail,
  MessageCircle,
  PackageSearch,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  FAQ_ITEMS,
  SITE_CONFIG,
  type SampleOrder,
} from '../data/northstarConfig';
import { formatCurrency, lookupOrder } from '../utils/storeLogic';
import type { TicketTopic } from '../utils/ticketLogic';

interface SupportSectionProps {
  orders: SampleOrder[];
  prefilledOrderId: string;
  onClearPrefill: () => void;
  onOpenChat: () => void;
  onOpenSupportTicket: (prefill?: { topic?: TicketTopic; orderId?: string }) => void;
}

export function SupportSection({
  orders,
  prefilledOrderId,
  onClearPrefill,
  onOpenChat,
  onOpenSupportTicket,
}: SupportSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [orderInput, setOrderInput] = useState('');
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [foundOrder, setFoundOrder] = useState<SampleOrder | null>(null);

  useEffect(() => {
    if (!prefilledOrderId) return;
    setOrderInput(prefilledOrderId);
    setSearchedId(prefilledOrderId);
    setFoundOrder(lookupOrder(prefilledOrderId, orders));
    onClearPrefill();
  }, [prefilledOrderId, orders, onClearPrefill]);

  const handleOrderLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderInput.trim();
    if (!trimmed) {
      setSearchedId('');
      setFoundOrder(null);
      return;
    }
    setSearchedId(trimmed);
    setFoundOrder(lookupOrder(trimmed, orders));
  };

  const handleSelectSampleId = (orderId: string) => {
    setOrderInput(orderId);
    setSearchedId(orderId);
    setFoundOrder(lookupOrder(orderId, orders));
  };

  return (
    <section id="support" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-[#0D9488] mb-1.5">Support</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2942]">
              Customer Support &amp; Order Lookup
            </h2>
            <p className="text-base text-slate-600 mt-2 max-w-2xl">
              Track shipments, review warranty and return terms, browse common
              questions, or reach our desk directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenSupportTicket()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Headset className="w-4 h-4" aria-hidden="true" />
              Open Support Ticket
            </button>
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F2942] bg-white border border-slate-300 hover:border-[#0D9488] hover:text-[#0D9488] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Ask Northstar Assistant
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: FAQ + Warranty & Returns */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-display text-lg font-semibold text-[#0F2942]">
                  Frequently Asked Questions
                </h3>
              </div>

              <div className="divide-y divide-slate-200">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-xs text-slate-500 mb-0.5">{item.category}</p>
                          <span className="text-sm sm:text-base font-semibold text-[#0F2942]">
                            {item.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#0D9488]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Order Status Lookup + Warranty & Returns */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-2">
                <PackageSearch className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-[#0F2942]">
                  Order Status Lookup
                </h3>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Enter an order ID to inspect its current status and dispatch summary.
              </p>

              <form onSubmit={handleOrderLookup} className="flex gap-2 mb-4">
                <label htmlFor="order-lookup-input" className="sr-only">
                  Order ID
                </label>
                <input
                  id="order-lookup-input"
                  type="text"
                  value={orderInput}
                  onChange={(e) => setOrderInput(e.target.value)}
                  placeholder="e.g., NS-1042"
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#1A3B5C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Check
                </button>
              </form>

              <div className="mb-5">
                <p className="text-xs text-slate-500 mb-2">Try a sample order ID:</p>
                <div className="flex flex-wrap gap-1.5">
                  {orders.slice(0, 5).map((order) => (
                    <button
                      key={order.orderId}
                      type="button"
                      onClick={() => handleSelectSampleId(order.orderId)}
                      className="px-2.5 py-1 text-xs font-mono font-medium text-[#0F2942] bg-[#F8FAFC] hover:bg-teal-50 hover:text-[#0D9488] border border-slate-200 rounded-md transition-colors cursor-pointer"
                    >
                      {order.orderId}
                    </button>
                  ))}
                </div>
              </div>

              {searchedId !== null && (
                <div
                  className="border-t border-slate-200 pt-4 animate-ns-fade-up"
                  data-testid="order-lookup-result"
                >
                  {foundOrder ? (
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono font-semibold text-[#0F2942] text-base">
                          {foundOrder.orderId}
                        </span>
                        <span className="text-xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md">
                          {foundOrder.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {foundOrder.customerLabel} · Placed {foundOrder.date}
                      </p>
                      <p className="text-slate-700 leading-snug pt-1">
                        {foundOrder.itemsSummary}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="text-xs text-slate-500">
                          {foundOrder.estimatedDelivery}
                        </span>
                        <span className="font-mono font-semibold text-[#0F2942] tabular-nums">
                          {formatCurrency(foundOrder.total)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 italic">
                        {foundOrder.carrierNote}
                      </p>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenSupportTicket({
                              topic: 'Order Status',
                              orderId: foundOrder.orderId,
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors cursor-pointer"
                        >
                          <Headset className="w-3.5 h-3.5" aria-hidden="true" />
                          Chat with a representative about {foundOrder.orderId}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-slate-600">
                      {searchedId ? (
                        <>
                          No order found matching{' '}
                          <span className="font-mono font-semibold text-[#0F2942]">
                            {searchedId}
                          </span>
                          . Double-check the ID or try one of the sample order buttons above.
                        </>
                      ) : (
                        'Please enter an order ID to search.'
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[#0F2942]">
                    Warranty Summary
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {SITE_CONFIG.policies.warrantySummary}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-1.5">
                  <RotateCcw className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[#0F2942]">
                    Returns Policy
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {SITE_CONFIG.policies.returnsSummary}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Contact Cards (Editable Placeholders from Central Config) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href={`mailto:${SITE_CONFIG.contact.email}`}
            className="bg-white border border-slate-200 hover:border-[#0D9488] rounded-xl p-5 flex items-start gap-3.5 transition-colors"
          >
            <Mail className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0F2942]">Email Support</h3>
              <p className="text-sm font-mono text-slate-700 truncate mt-0.5">
                {SITE_CONFIG.contact.email}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Replies {SITE_CONFIG.contact.responseTime.toLowerCase()}
              </p>
            </div>
          </a>

          <a
            href={`tel:${SITE_CONFIG.contact.phone.replace(/[^+\d]/g, '')}`}
            className="bg-white border border-slate-200 hover:border-[#0D9488] rounded-xl p-5 flex items-start gap-3.5 transition-colors"
          >
            <Phone className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0F2942]">Phone Desk</h3>
              <p className="text-sm font-mono text-slate-700 mt-0.5">
                {SITE_CONFIG.contact.phone}
              </p>
              <p className="text-xs text-slate-500 mt-1">{SITE_CONFIG.contact.hours}</p>
            </div>
          </a>

          <a
            href={`https://wa.me/${SITE_CONFIG.contact.whatsapp.replace(/[^\d]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-slate-200 hover:border-[#0D9488] rounded-xl p-5 flex items-start gap-3.5 transition-colors"
          >
            <MessageCircle
              className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0F2942]">WhatsApp Inquiry</h3>
              <p className="text-sm font-mono text-slate-700 mt-0.5">
                {SITE_CONFIG.contact.whatsappDisplay}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Direct messaging desk
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
