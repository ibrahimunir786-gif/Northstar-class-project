import { ArrowRight, RefreshCw, ShieldCheck, Truck, Headset } from 'lucide-react';
import { SITE_CONFIG } from '../data/northstarConfig';
import { ProductImage } from './ProductImage';

interface HeroSectionProps {
  onShopClick: () => void;
  onSellClick: () => void;
}

const VALUE_HIGHLIGHTS = [
  {
    icon: Truck,
    title: 'Clear Dispatch Terms',
    description: `Free standard shipping on orders over $${SITE_CONFIG.freeShippingThreshold}`,
  },
  {
    icon: ShieldCheck,
    title: 'Inspected Instruments',
    description: 'Clear condition grading across new and refurbished listings',
  },
  {
    icon: RefreshCw,
    title: 'Direct Clinic Buyback',
    description: 'List surplus or upgraded equipment for a fast Northstar offer',
  },
  {
    icon: Headset,
    title: 'Responsive Support',
    description: 'Order tracking, bulk quote assistance, and return guidance',
  },
];

export function HeroSection({ onShopClick, onSellClick }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-center animate-ns-fade-up">
            <p className="text-sm font-medium text-[#0D9488] tracking-wide mb-3">
              Surgical Instruments · Clinic Procurement · Equipment Trade-In
            </p>
            <h1
              id="hero-heading"
              className="font-display text-[clamp(2.15rem,3.3vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#0F2942] [text-wrap:balance] mb-5"
            >
              Precision surgical supplies, built for buying and selling.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600 max-w-xl mb-8">
              Source stainless-steel instruments, sterilization gear, diagnostics,
              disposables, and orthopedic tools—or list surplus clinic equipment
              directly with {SITE_CONFIG.brandName}.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onShopClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Shop Products
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSellClick}
                className="inline-flex items-center justify-center px-6 py-3 text-sm sm:text-base font-semibold text-[#0F2942] bg-white border border-slate-300 hover:border-[#0F2942] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942] focus-visible:ring-offset-2 active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sell Equipment
              </button>
            </div>
          </div>

          {/* Editorial Hero Image Column */}
          <div className="lg:col-span-7 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] aspect-[16/9] lg:aspect-auto lg:min-h-[380px]">
              <ProductImage
                src={SITE_CONFIG.heroImage}
                alt="Precision brushed stainless-steel surgical instruments arranged neatly on a clinical surface"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>

        {/* Utility Row below Hero Split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {VALUE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <Icon
                  className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-[#0F2942] mb-1">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-snug">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
