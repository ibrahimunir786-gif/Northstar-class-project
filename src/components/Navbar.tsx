import { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/northstarConfig';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSupport: () => void;
}

const NAV_LINKS = [
  { label: 'Shop', href: '#shop' },
  { label: 'Sell to Us', href: '#sell' },
  { label: 'Support', href: '#support' },
  { label: 'About', href: '#about' },
];

export function NorthstarLogoMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="6" fill="#0F2942" />
      <path
        d="M14 5.5L16.1 11.9L22.5 14L16.1 16.1L14 22.5L11.9 16.1L5.5 14L11.9 11.9L14 5.5Z"
        fill="#14B8A6"
      />
      <circle cx="14" cy="14" r="1.9" fill="#FFFFFF" />
    </svg>
  );
}

export function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  cartCount,
  onOpenCart,
  onOpenSupport,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-[#0F2942] whitespace-nowrap shrink-0 focus-visible:rounded-md"
        >
          <NorthstarLogoMark className="w-7 h-7 shrink-0" />
          <span className="font-display text-xl font-bold tracking-tight">
            {SITE_CONFIG.brandName}
          </span>
        </a>

        {/* Primary Navigation Links (Desktop) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F2942] transition-colors border-b-2 border-transparent hover:border-[#0D9488]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions: Search + Get Support + Cart */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <form
            onSubmit={handleFormSubmit}
            className="hidden xl:flex items-center relative"
            role="search"
            aria-label="Search surgical catalog"
          >
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search catalog or SKU..."
              aria-label="Search instruments or SKU"
              className="w-60 2xl:w-64 pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488] transition-colors"
            />
          </form>

          <button
            type="button"
            onClick={onOpenSupport}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Support
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            data-testid="navbar-cart-button"
            className="relative inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#F8FAFC] text-[#0F2942] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span
              className="font-mono text-xs font-semibold tabular-nums min-w-[18px] text-center"
              data-testid="cart-count-badge"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#0F2942] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-4">
          <form onSubmit={handleFormSubmit} role="search" aria-label="Mobile catalog search">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search instruments or SKU..."
                aria-label="Search instruments"
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400"
              />
            </div>
          </form>
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-slate-100">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-base font-medium text-[#0F2942] hover:text-[#0D9488] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSupport();
            }}
            className="w-full inline-flex items-center justify-center py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
          >
            Get Support
          </button>
        </div>
      )}
    </header>
  );
}
