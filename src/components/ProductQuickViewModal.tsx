import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Minus,
  PackageX,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { Product } from '../data/northstarConfig';
import { formatCurrency } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductQuickViewModal({
  product,
  onClose,
  onAddToCart,
}: ProductQuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleConfirmAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2942]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-2xl animate-ns-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
          <p className="text-xs text-slate-500">
            <span>{product.category}</span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span className="font-mono">{product.sku}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product quick view"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-[#0F2942] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6">
          {/* Image */}
          <div className="md:col-span-5">
            <ProductImage
              src={product.image}
              alt={product.imageAlt}
              position={product.imagePosition}
              zoom={product.imageZoom}
              className="aspect-[4/3] w-full rounded-xl border border-slate-200"
            />
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Condition</span>
                <span className="font-medium text-[#0F2942]">{product.condition}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Warranty</span>
                <span className="font-medium text-[#0F2942] text-right">
                  {product.warranty}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Availability</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#0F2942] tabular-nums">
                  {product.stockStatus === 'In Stock' && (
                    <Check className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  )}
                  {product.stockStatus === 'Low Stock' && (
                    <AlertCircle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  )}
                  {product.stockStatus === 'Out of Stock' && (
                    <PackageX className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  )}
                  {product.stockStatus}
                  {product.stockCount > 0 ? ` (${product.stockCount})` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Details & Specs */}
          <div className="md:col-span-7 flex flex-col">
            <h2
              id="quick-view-title"
              className="font-display text-2xl font-bold text-[#0F2942] leading-snug mb-2"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline gap-2.5 mb-4">
              <span className="font-mono text-2xl font-semibold text-[#0F2942] tabular-nums">
                {formatCurrency(product.price)}
              </span>
              <span className="text-sm text-slate-500">per {product.unitLabel}</span>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
              {product.fullDescription}
            </p>

            {/* Technical Specifications */}
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-[#0F2942] mb-2.5">
                Specifications
              </h3>
              <dl className="divide-y divide-slate-100 border-y border-slate-200">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <dt className="text-slate-500 shrink-0">{spec.label}</dt>
                    <dd className="text-[#0F2942] font-medium text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="text-xs text-slate-500 mb-6">{product.bulkPricingNote}</p>

            {/* Actions */}
            <div className="mt-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between border border-slate-200 rounded-lg bg-[#F8FAFC] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#0F2942] hover:bg-slate-200/70 rounded-md cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-semibold text-[#0F2942] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#0F2942] hover:bg-slate-200/70 rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {product.stockStatus === 'Out of Stock'
                  ? `Add ${quantity} for Quote`
                  : `Add to Cart · ${formatCurrency(product.price * quantity)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
