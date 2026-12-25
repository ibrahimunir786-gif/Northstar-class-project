import { SITE_CONFIG } from '../data/northstarConfig';
import { NorthstarLogoMark } from './Navbar';

export function Footer() {
  return (
    <footer className="bg-[#0F2942] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          <div className="md:col-span-5">
            <a
              href="#top"
              aria-label="Back to top"
              className="inline-flex items-center gap-2.5 text-white mb-3"
            >
              <NorthstarLogoMark className="w-7 h-7" />
              <span className="font-display text-xl font-bold tracking-tight">
                {SITE_CONFIG.brandName}
              </span>
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Surgical instruments, sterilization units, diagnostic tools,
              disposables, and orthopedic equipment for buying and clinic
              trade-in.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-3">Navigation</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#shop" className="hover:text-teal-300 transition-colors">
                  Shop Products
                </a>
              </li>
              <li>
                <a href="#sell" className="hover:text-teal-300 transition-colors">
                  Sell to Us
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-teal-300 transition-colors">
                  Customer Support
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-teal-300 transition-colors">
                  About
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-3">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="font-mono hover:text-teal-300 transition-colors"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${SITE_CONFIG.contact.phone.replace(/[^+\d]/g, '')}`}
                  className="font-mono hover:text-teal-300 transition-colors"
                >
                  {SITE_CONFIG.contact.phone}
                </a>
              </li>
              <li className="text-slate-400 text-xs pt-1">{SITE_CONFIG.contact.hours}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved.
          </p>
          <p>Surgical procurement &amp; equipment trade-in</p>
        </div>
      </div>
    </footer>
  );
}
