import { useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type EquipmentCondition,
  type ProductCategory,
} from '../data/northstarConfig';
import {
  formatCurrency,
  validateTradeInForm,
  type TradeInFormInput,
} from '../utils/storeLogic';

interface SubmittedListing extends TradeInFormInput {
  referenceId: string;
  submittedAt: string;
}

const INITIAL_TRADE_IN: TradeInFormInput = {
  itemName: '',
  category: 'General Surgery',
  condition: 'Refurbished',
  quantity: '1',
  askingPrice: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  notes: '',
};

const CONDITIONS: EquipmentCondition[] = ['New', 'Refurbished', 'Used'];

export function SellToUsSection() {
  const [form, setForm] = useState<TradeInFormInput>(INITIAL_TRADE_IN);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submission, setSubmission] = useState<SubmittedListing | null>(null);

  const handleChange = (field: keyof TradeInFormInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTradeInForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const refNum = Math.floor(2000 + Math.random() * 7999);
    setSubmission({
      ...form,
      referenceId: `TI-${refNum}`,
      submittedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    });
    setForm(INITIAL_TRADE_IN);
    setErrors({});
  };

  return (
    <section id="sell" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Explanation Column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#0D9488] mb-1.5">Sell to Us</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2942] [text-wrap:balance] mb-4">
              Turn surplus surgical inventory into working capital.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-8">
              Hospitals, outpatient clinics, and medical distributors can list
              new, refurbished, or well-maintained used instruments for direct
              purchase or trade-in evaluation.
            </p>

            <ol className="space-y-5 border-t border-slate-200 pt-6">
              <li className="flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0D9488] shrink-0 mt-0.5 tabular-nums">
                  01.
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F2942] mb-1">
                    Submit equipment details
                  </h3>
                  <p className="text-sm text-slate-600 leading-snug">
                    Include category, condition grade, quantity, and your target
                    asking price.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0D9488] shrink-0 mt-0.5 tabular-nums">
                  02.
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F2942] mb-1">
                    Intake &amp; valuation review
                  </h3>
                  <p className="text-sm text-slate-600 leading-snug">
                    Our desk verifies model details and may request photos or
                    service logs before finalizing an offer.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-mono text-sm font-semibold text-[#0D9488] shrink-0 mt-0.5 tabular-nums">
                  03.
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F2942] mb-1">
                    Approve &amp; coordinate pickup
                  </h3>
                  <p className="text-sm text-slate-600 leading-snug">
                    Once agreed, we arrange protective shipping instructions and
                    settlement terms directly with your facility.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Form / Confirmation Column */}
          <div className="lg:col-span-7">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 sm:p-8">
              {submission ? (
                <div className="space-y-6 animate-ns-fade-up" data-testid="tradein-confirmation">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-7 h-7 text-[#0D9488] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#0F2942]">
                        Listing submitted for review
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Thank you, {submission.contactName}. Reference{' '}
                        <span className="font-mono font-semibold text-[#0F2942]">
                          {submission.referenceId}
                        </span>{' '}
                        was recorded on {submission.submittedAt}.
                      </p>
                    </div>
                  </div>

                  <dl className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 text-sm">
                    <div className="px-4 py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Item Name</dt>
                      <dd className="font-semibold text-[#0F2942] text-right">
                        {submission.itemName}
                      </dd>
                    </div>
                    <div className="px-4 py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Category · Condition</dt>
                      <dd className="font-medium text-[#0F2942] text-right">
                        {submission.category} · {submission.condition}
                      </dd>
                    </div>
                    <div className="px-4 py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Quantity</dt>
                      <dd className="font-mono font-medium text-[#0F2942] tabular-nums">
                        {submission.quantity}
                      </dd>
                    </div>
                    <div className="px-4 py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Asking Price (Total)</dt>
                      <dd className="font-mono font-semibold text-[#0F2942] tabular-nums">
                        {formatCurrency(Number(submission.askingPrice))}
                      </dd>
                    </div>
                    <div className="px-4 py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Contact</dt>
                      <dd className="text-[#0F2942] text-right">
                        {submission.contactEmail}
                        {submission.contactPhone ? ` · ${submission.contactPhone}` : ''}
                      </dd>
                    </div>
                    {submission.notes.trim() && (
                      <div className="px-4 py-3">
                        <dt className="text-slate-500 mb-1">Notes</dt>
                        <dd className="text-[#0F2942]">{submission.notes}</dd>
                      </div>
                    )}
                  </dl>

                  <p className="text-xs text-slate-500">
                    Our intake team reviews submissions and replies within one
                    business day. (This demo form displays a local confirmation
                    summary without sending external emails.)
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmission(null)}
                    className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    List Another Item
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-200 mb-2">
                    <ClipboardCheck className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                    <h3 className="font-display text-lg font-semibold text-[#0F2942]">
                      Equipment Trade-In &amp; Listing Form
                    </h3>
                  </div>

                  <div>
                    <label
                      htmlFor="sell-item-name"
                      className="block text-sm font-medium text-[#0F2942] mb-1"
                    >
                      Item Name / Model *
                    </label>
                    <input
                      id="sell-item-name"
                      type="text"
                      value={form.itemName}
                      onChange={(e) => handleChange('itemName', e.target.value)}
                      placeholder="e.g., 18L Benchtop Steam Autoclave or Orthopedic Tray Set"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                    />
                    {errors.itemName && (
                      <p className="text-xs text-red-600 mt-1">{errors.itemName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-category"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Category
                      </label>
                      <select
                        id="sell-category"
                        value={form.category}
                        onChange={(e) =>
                          handleChange('category', e.target.value as ProductCategory)
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] focus:border-[#0D9488]"
                      >
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#0F2942] mb-1">
                        Condition
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {CONDITIONS.map((cond) => (
                          <button
                            key={cond}
                            type="button"
                            onClick={() => handleChange('condition', cond)}
                            aria-pressed={form.condition === cond}
                            className={`py-2.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                              form.condition === cond
                                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {cond}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-quantity"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Quantity *
                      </label>
                      <input
                        id="sell-quantity"
                        type="number"
                        min={1}
                        step={1}
                        value={form.quantity}
                        onChange={(e) => handleChange('quantity', e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-lg text-[#0F2942] focus:border-[#0D9488] tabular-nums"
                      />
                      {errors.quantity && (
                        <p className="text-xs text-red-600 mt-1">{errors.quantity}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="sell-price"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Asking Price (USD Total) *
                      </label>
                      <input
                        id="sell-price"
                        type="number"
                        min={1}
                        step="any"
                        value={form.askingPrice}
                        onChange={(e) => handleChange('askingPrice', e.target.value)}
                        placeholder="1500"
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488] tabular-nums"
                      />
                      {errors.askingPrice && (
                        <p className="text-xs text-red-600 mt-1">{errors.askingPrice}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="sell-contact-name"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Contact Name *
                      </label>
                      <input
                        id="sell-contact-name"
                        type="text"
                        value={form.contactName}
                        onChange={(e) => handleChange('contactName', e.target.value)}
                        placeholder="Samir Khan"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                      />
                      {errors.contactName && (
                        <p className="text-xs text-red-600 mt-1">{errors.contactName}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="sell-contact-email"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Email *
                      </label>
                      <input
                        id="sell-contact-email"
                        type="email"
                        value={form.contactEmail}
                        onChange={(e) => handleChange('contactEmail', e.target.value)}
                        placeholder="seller@clinic.org"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                      />
                      {errors.contactEmail && (
                        <p className="text-xs text-red-600 mt-1">{errors.contactEmail}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="sell-contact-phone"
                        className="block text-sm font-medium text-[#0F2942] mb-1"
                      >
                        Phone
                      </label>
                      <input
                        id="sell-contact-phone"
                        type="tel"
                        value={form.contactPhone}
                        onChange={(e) => handleChange('contactPhone', e.target.value)}
                        placeholder="+1 (555) 014-8200"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sell-notes"
                      className="block text-sm font-medium text-[#0F2942] mb-1"
                    >
                      Condition &amp; Lot Notes
                    </label>
                    <textarea
                      id="sell-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => handleChange('notes', e.target.value)}
                      placeholder="Service history, missing accessories, sterilization compatibility, or pickup location..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488] resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      Fields marked * are required for evaluation.
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Submit Equipment Listing
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
