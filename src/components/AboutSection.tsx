import { FileText, Layers, Scale } from 'lucide-react';
import { CERTIFICATIONS, SITE_CONFIG } from '../data/northstarConfig';

export function AboutSection() {
  return (
    <section id="about" className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#0D9488] mb-1.5">About</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2942] [text-wrap:balance] mb-4">
              Built for straightforward surgical procurement and resale.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-4">
              {SITE_CONFIG.legalName} brings buying and selling together in one
              catalog—helping clinics source stainless-steel instruments,
              sterilization units, diagnostics, disposables, and orthopedic sets
              while offering a structured path to sell surplus inventory.
            </p>
            <p className="text-base text-slate-600 leading-relaxed">
              Every listing states its condition, unit format, warranty terms,
              and bulk quote option upfront. Contact details, pricing, and
              documentation entries are maintained in a single configuration file
              so catalog records stay easy to update.
            </p>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <Scale className="w-5 h-5 text-[#0D9488] mb-2.5" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[#0F2942] mb-1">
                  Transparent Pricing
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Clear per-unit and pack pricing, shipping thresholds, and no
                  surprise quote barriers for catalog items.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <Layers className="w-5 h-5 text-[#0D9488] mb-2.5" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[#0F2942] mb-1">
                  Two-Way Marketplace
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Buy clinic-ready instruments today or submit surplus equipment
                  for valuation and buyout review.
                </p>
              </div>
            </div>

            {/* Certifications / Documentation — Strictly Editable, Zero Fake Claims */}
            <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[#0F2942]">
                  Documentation &amp; Certifications
                </h3>
              </div>

              {CERTIFICATIONS.length > 0 ? (
                <ul className="divide-y divide-slate-200 mt-3 text-sm">
                  {CERTIFICATIONS.map((cert) => (
                    <li
                      key={`${cert.title}-${cert.reference}`}
                      className="py-2.5 flex items-baseline justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-[#0F2942]">{cert.title}</p>
                        <p className="text-xs text-slate-500">{cert.issuer}</p>
                      </div>
                      <span className="font-mono text-xs text-slate-700">
                        {cert.reference}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verified supplier documentation, manufacturer specifications, and
                  lot records are provided upon request with qualifying orders.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
